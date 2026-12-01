const request = require('supertest');
const { createApp } = require('../../src/app');
const { Loan } = require('../../src/domain/entities/Loan');
const { criarRepositoriosEmMemoria } = require('../helpers/inMemoryRepositories');

/**
 * Testes de integracao: requisicoes HTTP reais (Supertest) passando por
 * rotas -> validacao Zod -> controllers -> use cases -> repositorios.
 *
 * O app recebe repositorios em memoria pelo Composition Root, entao os testes
 * nao precisam de banco de dados e cada teste comeca com o estado zerado.
 */

const LIVRO = {
  titulo: 'Clean Architecture',
  autor: 'Robert C. Martin',
  isbn: '9780134494166',
  categoria: 'Engenharia de Software',
  quantidadeTotal: 2,
};
const ALUNO = { nome: 'Ana', matricula: 'A1', email: 'ana@x.com', tipo: 'ALUNO' };

let repos;
let app;

beforeEach(() => {
  repos = criarRepositoriosEmMemoria();
  app = createApp(repos);
});

describe('Livros', () => {
  it('POST /livros cadastra e GET lista e busca por id', async () => {
    const criado = await request(app).post('/livros').send(LIVRO).expect(201);
    expect(criado.body).toMatchObject({ id: 1, ...LIVRO, quantidadeDisponivel: 2 });

    const lista = await request(app).get('/livros').expect(200);
    expect(lista.body).toHaveLength(1);

    await request(app).get('/livros/1').expect(200);
  });

  it('POST /livros com campos faltando retorna 400 com detalhes (Zod)', async () => {
    const resposta = await request(app).post('/livros').send({ titulo: 'X' }).expect(400);

    expect(resposta.body.erro).toBe('Dados de entrada invalidos.');
    expect(resposta.body.detalhes.map((d) => d.campo)).toEqual(
      expect.arrayContaining(['autor', 'isbn', 'categoria', 'quantidadeTotal'])
    );
  });

  it('POST /livros rejeita quantidade invalida e ignora quantidadeDisponivel enviada', async () => {
    await request(app)
      .post('/livros')
      .send({ ...LIVRO, quantidadeTotal: 0 })
      .expect(400);

    const criado = await request(app)
      .post('/livros')
      .send({ ...LIVRO, quantidadeDisponivel: 99 })
      .expect(201);
    expect(criado.body.quantidadeDisponivel).toBe(2);
  });

  it('POST /livros com ISBN repetido retorna 409', async () => {
    await request(app).post('/livros').send(LIVRO).expect(201);
    await request(app).post('/livros').send(LIVRO).expect(409);
  });

  it('PUT /livros/:id atualiza e exige ao menos um campo', async () => {
    await request(app).post('/livros').send(LIVRO).expect(201);

    const atualizado = await request(app).put('/livros/1').send({ quantidadeTotal: 5 }).expect(200);
    expect(atualizado.body).toMatchObject({ quantidadeTotal: 5, quantidadeDisponivel: 5 });

    const vazio = await request(app).put('/livros/1').send({}).expect(400);
    expect(vazio.body.detalhes[0].mensagem).toMatch(/ao menos um campo/);
  });

  it('sinopse e opcional: e salva, devolvida, atualizada e apagada', async () => {
    const sem = await request(app).post('/livros').send(LIVRO).expect(201);
    expect(sem.body.sinopse).toBeNull();

    const com = await request(app)
      .post('/livros')
      .send({ ...LIVRO, isbn: '111', sinopse: '  Um resumo curto.  ' })
      .expect(201);
    expect(com.body.sinopse).toBe('Um resumo curto.');

    const editada = await request(app)
      .put('/livros/' + com.body.id)
      .send({ sinopse: 'Outro resumo.' })
      .expect(200);
    expect(editada.body.sinopse).toBe('Outro resumo.');

    const apagada = await request(app)
      .put('/livros/' + com.body.id)
      .send({ sinopse: '' })
      .expect(200);
    expect(apagada.body.sinopse).toBeNull();
  });

  it('sinopse com mais de 600 caracteres retorna 400', async () => {
    const resposta = await request(app)
      .post('/livros')
      .send({ ...LIVRO, sinopse: 'a'.repeat(601) })
      .expect(400);
    expect(resposta.body.detalhes[0]).toEqual({
      campo: 'sinopse',
      mensagem: 'O campo sinopse deve ter no maximo 600 caracteres.',
    });
  });

  it('DELETE /livros/:id remove e depois retorna 404', async () => {
    await request(app).post('/livros').send(LIVRO).expect(201);
    await request(app).delete('/livros/1').expect(204);
    await request(app).get('/livros/1').expect(404);
  });

  it('id invalido na URL retorna 400', async () => {
    await request(app).get('/livros/abc').expect(400);
  });
});

describe('Usuarios', () => {
  it('POST /usuarios cadastra e GET busca', async () => {
    await request(app).post('/usuarios').send(ALUNO).expect(201);
    const resposta = await request(app).get('/usuarios/1').expect(200);
    expect(resposta.body).toMatchObject(ALUNO);
    await request(app).get('/usuarios').expect(200);
  });

  it('POST /usuarios valida tipo e e-mail (Zod)', async () => {
    const resposta = await request(app)
      .post('/usuarios')
      .send({ ...ALUNO, tipo: 'VISITANTE', email: 'nao-e-email' })
      .expect(400);

    expect(resposta.body.detalhes).toEqual(
      expect.arrayContaining([
        { campo: 'tipo', mensagem: 'O campo tipo deve ser: ALUNO, PROFESSOR.' },
        { campo: 'email', mensagem: 'O campo email deve ser um e-mail valido.' },
      ])
    );
  });

  it('PUT e DELETE /usuarios/:id', async () => {
    await request(app).post('/usuarios').send(ALUNO).expect(201);
    const atualizado = await request(app)
      .put('/usuarios/1')
      .send({ tipo: 'PROFESSOR' })
      .expect(200);
    expect(atualizado.body.tipo).toBe('PROFESSOR');

    await request(app).delete('/usuarios/1').expect(204);
    await request(app).get('/usuarios/1').expect(404);
  });
});

describe('Emprestimos', () => {
  beforeEach(async () => {
    await request(app).post('/livros').send(LIVRO).expect(201);
    await request(app).post('/usuarios').send(ALUNO).expect(201);
  });

  it('fluxo completo: empresta, baixa estoque, devolve e devolve de novo (409)', async () => {
    const emprestimo = await request(app)
      .post('/emprestimos')
      .send({ livroId: 1, usuarioId: 1 })
      .expect(201);
    expect(emprestimo.body).toMatchObject({ status: 'ATIVO', diasDeAtraso: 0 });

    const livro = await request(app).get('/livros/1');
    expect(livro.body.quantidadeDisponivel).toBe(1);

    const devolvido = await request(app).patch('/emprestimos/1/devolucao').expect(200);
    expect(devolvido.body.status).toBe('DEVOLVIDO');

    await request(app).patch('/emprestimos/1/devolucao').expect(409);
    await request(app).get('/emprestimos/1').expect(200);
  });

  it('POST /emprestimos valida o corpo (Zod)', async () => {
    const resposta = await request(app).post('/emprestimos').send({ livroId: 'um' }).expect(400);
    expect(resposta.body.detalhes.map((d) => d.campo)).toEqual(['livroId', 'usuarioId']);
  });

  it('POST /emprestimos retorna 404 para livro ou usuario inexistente', async () => {
    await request(app).post('/emprestimos').send({ livroId: 9, usuarioId: 1 }).expect(404);
    await request(app).post('/emprestimos').send({ livroId: 1, usuarioId: 9 }).expect(404);
  });

  it('Regra 3: usuario com emprestimo atrasado recebe 409 pela API', async () => {
    // Emprestimo antigo, gravado direto no repositorio com prazo ja vencido.
    await repos.loanRepository.registrarEmprestimo(
      new Loan({
        livroId: 1,
        usuarioId: 1,
        dataEmprestimo: new Date('2026-01-01T12:00:00Z'),
        dataDevolucaoPrevista: new Date('2026-01-08T12:00:00Z'),
      }),
      await repos.bookRepository.findById(1)
    );

    const resposta = await request(app)
      .post('/emprestimos')
      .send({ livroId: 1, usuarioId: 1 })
      .expect(409);
    expect(resposta.body.erro).toMatch(/atrasado/);

    const atrasados = await request(app).get('/emprestimos?status=ATRASADO').expect(200);
    expect(atrasados.body).toHaveLength(1);
    expect(atrasados.body[0].diasDeAtraso).toBeGreaterThan(0);
  });

  it('GET /emprestimos aplica filtros e valida a query', async () => {
    await request(app).post('/emprestimos').send({ livroId: 1, usuarioId: 1 }).expect(201);

    const doUsuario = await request(app).get('/emprestimos?usuarioId=1&livroId=1').expect(200);
    expect(doUsuario.body).toHaveLength(1);

    const deOutro = await request(app).get('/emprestimos?usuarioId=2').expect(200);
    expect(deOutro.body).toHaveLength(0);

    await request(app).get('/emprestimos?status=PERDIDO').expect(400);
    await request(app).get('/emprestimos?usuarioId=abc').expect(400);
  });
});

describe('Infraestrutura HTTP', () => {
  it('rota inexistente retorna 404 em JSON', async () => {
    const resposta = await request(app).get('/nao-existe').expect(404);
    expect(resposta.body.erro).toMatch(/nao encontrada/);
  });

  it('JSON malformado retorna 400', async () => {
    await request(app)
      .post('/livros')
      .set('Content-Type', 'application/json')
      .send('{ invalido')
      .expect(400);
  });

  it('erro inesperado retorna 500 sem expor detalhes', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    repos.bookRepository.findAll = async () => {
      throw new Error('falha de conexao');
    };

    const resposta = await request(app).get('/livros').expect(500);
    expect(resposta.body).toEqual({ erro: 'Erro interno do servidor.' });
  });

  it('serve o front-end na raiz', async () => {
    const pagina = await request(app).get('/').expect(200).expect('Content-Type', /html/);
    expect(pagina.text).toContain('<title>Biblioteca');
    await request(app)
      .get('/app.js')
      .expect(200)
      .expect('Content-Type', /javascript/);
  });

  it('libera CORS e responde o preflight, para o front aberto fora do Express', async () => {
    const resposta = await request(app)
      .options('/livros/1')
      .set('Origin', 'null')
      .set('Access-Control-Request-Method', 'PUT')
      .expect(204);
    expect(resposta.headers['access-control-allow-origin']).toBe('*');
    expect(resposta.headers['access-control-allow-methods']).toMatch(/PATCH/);

    const get = await request(app).get('/livros').expect(200);
    expect(get.headers['access-control-allow-origin']).toBe('*');
  });

  it('serve a documentacao Swagger', async () => {
    const spec = await request(app).get('/api-docs.json').expect(200);
    expect(spec.body.openapi).toMatch(/^3\./);
    expect(Object.keys(spec.body.paths)).toContain('/emprestimos/{id}/devolucao');

    await request(app).get('/api-docs/').expect(200).expect('Content-Type', /html/);
  });
});
