const { CreateLoanUseCase } = require('../../../src/application/useCases/loans/CreateLoanUseCase');
const { ReturnLoanUseCase } = require('../../../src/application/useCases/loans/ReturnLoanUseCase');
const { ListLoansUseCase } = require('../../../src/application/useCases/loans/ListLoansUseCase');
const {
  GetLoanByIdUseCase,
} = require('../../../src/application/useCases/loans/GetLoanByIdUseCase');
const { Book } = require('../../../src/domain/entities/Book');
const { User, TIPOS_USUARIO } = require('../../../src/domain/entities/User');
const { STATUS_EMPRESTIMO } = require('../../../src/domain/entities/Loan');
const { criarRepositoriosEmMemoria } = require('../../helpers/inMemoryRepositories');

describe('Use Cases de emprestimo', () => {
  const HOJE = new Date('2026-03-01T12:00:00Z');

  let repos;
  let createLoan;
  let aluno;
  let professor;
  let livro;

  async function cadastrarLivro(dados = {}) {
    return repos.bookRepository.create(
      new Book({
        titulo: 'Livro',
        autor: 'Autor',
        isbn: `isbn-${repos.bookRepository.proximoId}`,
        categoria: 'C',
        quantidadeTotal: 5,
        ...dados,
      })
    );
  }

  beforeEach(async () => {
    repos = criarRepositoriosEmMemoria();
    createLoan = new CreateLoanUseCase(repos);
    aluno = await repos.userRepository.create(
      new User({ nome: 'Ana', matricula: 'A1', email: 'ana@x.com', tipo: TIPOS_USUARIO.ALUNO })
    );
    professor = await repos.userRepository.create(
      new User({ nome: 'Rui', matricula: 'P1', email: 'rui@x.com', tipo: TIPOS_USUARIO.PROFESSOR })
    );
    livro = await cadastrarLivro();
  });

  describe('CreateLoanUseCase', () => {
    it('cria o emprestimo com prazo de 7 dias para aluno (Regra 2)', async () => {
      const emprestimo = await createLoan.execute({ livroId: livro.id, usuarioId: aluno.id }, HOJE);
      expect(emprestimo.dataDevolucaoPrevista).toEqual(new Date('2026-03-08T12:00:00Z'));
      expect(emprestimo.status).toBe(STATUS_EMPRESTIMO.ATIVO);
    });

    it('cria o emprestimo com prazo de 14 dias para professor (Regra 2)', async () => {
      const emprestimo = await createLoan.execute(
        { livroId: livro.id, usuarioId: professor.id },
        HOJE
      );
      expect(emprestimo.dataDevolucaoPrevista).toEqual(new Date('2026-03-15T12:00:00Z'));
    });

    it('da baixa de 1 exemplar no estoque (Regra 5)', async () => {
      await createLoan.execute({ livroId: livro.id, usuarioId: aluno.id }, HOJE);
      expect((await repos.bookRepository.findById(livro.id)).quantidadeDisponivel).toBe(4);
    });

    it('bloqueia o 4o emprestimo em aberto (Regra 1)', async () => {
      for (let i = 0; i < 3; i++) {
        await createLoan.execute({ livroId: livro.id, usuarioId: aluno.id }, HOJE);
      }
      await expect(
        createLoan.execute({ livroId: livro.id, usuarioId: aluno.id }, HOJE)
      ).rejects.toMatchObject({ statusCode: 409, message: expect.stringMatching(/limite/) });
    });

    it('bloqueia livro sem exemplar disponivel (Regra 4)', async () => {
      const esgotado = await cadastrarLivro({ quantidadeTotal: 1 });
      await createLoan.execute({ livroId: esgotado.id, usuarioId: professor.id }, HOJE);
      await expect(
        createLoan.execute({ livroId: esgotado.id, usuarioId: aluno.id }, HOJE)
      ).rejects.toMatchObject({ statusCode: 409 });
    });

    it('retorna 404 para usuario inexistente', async () => {
      await expect(createLoan.execute({ livroId: livro.id, usuarioId: 999 })).rejects.toMatchObject(
        { statusCode: 404, message: 'Usuario nao encontrado.' }
      );
    });

    it('retorna 404 para livro inexistente', async () => {
      await expect(createLoan.execute({ livroId: 999, usuarioId: aluno.id })).rejects.toMatchObject(
        { statusCode: 404, message: 'Livro nao encontrado.' }
      );
    });
  });

  describe('ReturnLoanUseCase', () => {
    it('devolve o emprestimo e o exemplar volta ao acervo (Regra 6)', async () => {
      const emprestimo = await createLoan.execute({ livroId: livro.id, usuarioId: aluno.id }, HOJE);
      const devolvido = await new ReturnLoanUseCase(repos).execute(emprestimo.id, HOJE);

      expect(devolvido.status).toBe(STATUS_EMPRESTIMO.DEVOLVIDO);
      expect((await repos.bookRepository.findById(livro.id)).quantidadeDisponivel).toBe(5);
    });

    it('nao devolve duas vezes nem mexe no estoque (Regra 7)', async () => {
      const returnLoan = new ReturnLoanUseCase(repos);
      const emprestimo = await createLoan.execute({ livroId: livro.id, usuarioId: aluno.id }, HOJE);
      await returnLoan.execute(emprestimo.id, HOJE);

      await expect(returnLoan.execute(emprestimo.id, HOJE)).rejects.toMatchObject({
        statusCode: 409,
      });
      expect((await repos.bookRepository.findById(livro.id)).quantidadeDisponivel).toBe(5);
    });

    it('retorna 404 para emprestimo inexistente', async () => {
      await expect(new ReturnLoanUseCase(repos).execute(999)).rejects.toMatchObject({
        statusCode: 404,
      });
    });
  });

  describe('ListLoansUseCase e GetLoanByIdUseCase', () => {
    const DEPOIS_DO_PRAZO_DO_ALUNO = new Date('2026-03-10T12:00:00Z');

    beforeEach(async () => {
      await createLoan.execute({ livroId: livro.id, usuarioId: aluno.id }, HOJE);
      await createLoan.execute({ livroId: livro.id, usuarioId: professor.id }, HOJE);
    });

    it('filtra por usuario', async () => {
      const lista = await new ListLoansUseCase(repos).execute({ usuarioId: aluno.id });
      expect(lista).toHaveLength(1);
      expect(lista[0].usuarioId).toBe(aluno.id);
    });

    it('filtra pelo status calculado na data de referencia (Regra 8)', async () => {
      const listLoans = new ListLoansUseCase(repos);
      const atrasados = await listLoans.execute(
        { status: STATUS_EMPRESTIMO.ATRASADO },
        DEPOIS_DO_PRAZO_DO_ALUNO
      );
      const ativos = await listLoans.execute(
        { status: STATUS_EMPRESTIMO.ATIVO },
        DEPOIS_DO_PRAZO_DO_ALUNO
      );

      expect(atrasados.map((e) => e.usuarioId)).toEqual([aluno.id]);
      expect(ativos.map((e) => e.usuarioId)).toEqual([professor.id]);
    });

    it('rejeita status invalido com 400', async () => {
      await expect(
        new ListLoansUseCase(repos).execute({ status: 'PERDIDO' })
      ).rejects.toMatchObject({ statusCode: 400 });
    });

    it('busca por id e retorna 404 quando nao existe', async () => {
      const getLoanById = new GetLoanByIdUseCase(repos);
      expect((await getLoanById.execute(1)).id).toBe(1);
      await expect(getLoanById.execute(999)).rejects.toMatchObject({ statusCode: 404 });
    });
  });
});
