const { TIPOS_USUARIO_VALIDOS } = require('../domain/entities/User');
const { STATUS_EMPRESTIMO_VALIDOS } = require('../domain/entities/Loan');

/**
 * Especificacao OpenAPI 3 da Library API, servida pelo Swagger UI em /api-docs.
 *
 * Escrita a mao (e nao gerada pelo swagger-autogen) porque as rotas sao montadas
 * por funcoes que recebem o controller, e a geracao automatica nao consegue
 * segui-las. Os enums vem do dominio, entao a documentacao acompanha o codigo.
 */

const ref = (nome) => ({ $ref: `#/components/schemas/${nome}` });
const json = (schema) => ({ content: { 'application/json': { schema } } });
const resposta = (description, schema) =>
  schema ? { description, ...json(schema) } : { description };

const erro = (description) => ({ description, ...json(ref('Erro')) });
const ERRO_400 = erro('Dados de entrada invalidos.');
const ERRO_404 = erro('Recurso nao encontrado.');

const parametroId = (descricao) => ({
  name: 'id',
  in: 'path',
  required: true,
  description: descricao,
  schema: { type: 'integer', minimum: 1 },
});

const openapi = {
  openapi: '3.0.3',
  info: {
    title: 'Library API',
    version: '1.0.0',
    description:
      'API REST para gerenciamento de biblioteca: livros, usuarios e emprestimos.\n\n' +
      'Erros sempre voltam no formato `{ "erro": "mensagem" }`. Erros de validacao ' +
      'trazem tambem `detalhes`, com cada campo invalido.',
  },
  servers: [{ url: 'http://localhost:3000', description: 'Desenvolvimento' }],
  tags: [
    { name: 'Livros', description: 'Acervo e controle de exemplares' },
    { name: 'Usuarios', description: 'Alunos e professores' },
    { name: 'Emprestimos', description: 'Emprestimos e devolucoes' },
  ],
  paths: {
    '/livros': {
      get: {
        tags: ['Livros'],
        summary: 'Lista os livros',
        responses: { 200: resposta('Lista de livros.', { type: 'array', items: ref('Livro') }) },
      },
      post: {
        tags: ['Livros'],
        summary: 'Cadastra um livro',
        description: 'Todos os exemplares de um livro novo ficam disponiveis.',
        requestBody: { required: true, ...json(ref('LivroEntrada')) },
        responses: {
          201: resposta('Livro cadastrado.', ref('Livro')),
          400: ERRO_400,
          409: erro('ISBN ja cadastrado.'),
        },
      },
    },
    '/livros/{id}': {
      parameters: [parametroId('Id do livro')],
      get: {
        tags: ['Livros'],
        summary: 'Busca um livro',
        responses: {
          200: resposta('Livro encontrado.', ref('Livro')),
          400: ERRO_400,
          404: ERRO_404,
        },
      },
      put: {
        tags: ['Livros'],
        summary: 'Atualiza um livro',
        description:
          'Apenas os campos enviados sao alterados. A quantidadeTotal nao pode ficar ' +
          'abaixo do numero de exemplares emprestados.',
        requestBody: { required: true, ...json(ref('LivroAtualizacao')) },
        responses: {
          200: resposta('Livro atualizado.', ref('Livro')),
          400: ERRO_400,
          404: ERRO_404,
          409: erro('ISBN ja cadastrado ou quantidade menor que a emprestada.'),
        },
      },
      delete: {
        tags: ['Livros'],
        summary: 'Remove um livro',
        responses: {
          204: resposta('Livro removido.'),
          400: ERRO_400,
          404: ERRO_404,
          409: erro('O livro possui emprestimos registrados.'),
        },
      },
    },
    '/usuarios': {
      get: {
        tags: ['Usuarios'],
        summary: 'Lista os usuarios',
        responses: {
          200: resposta('Lista de usuarios.', { type: 'array', items: ref('Usuario') }),
        },
      },
      post: {
        tags: ['Usuarios'],
        summary: 'Cadastra um usuario',
        requestBody: { required: true, ...json(ref('UsuarioEntrada')) },
        responses: {
          201: resposta('Usuario cadastrado.', ref('Usuario')),
          400: ERRO_400,
          409: erro('Matricula ou e-mail ja cadastrado.'),
        },
      },
    },
    '/usuarios/{id}': {
      parameters: [parametroId('Id do usuario')],
      get: {
        tags: ['Usuarios'],
        summary: 'Busca um usuario',
        responses: {
          200: resposta('Usuario encontrado.', ref('Usuario')),
          400: ERRO_400,
          404: ERRO_404,
        },
      },
      put: {
        tags: ['Usuarios'],
        summary: 'Atualiza um usuario',
        description:
          'Apenas os campos enviados sao alterados. Mudar o tipo afeta somente emprestimos futuros.',
        requestBody: { required: true, ...json(ref('UsuarioAtualizacao')) },
        responses: {
          200: resposta('Usuario atualizado.', ref('Usuario')),
          400: ERRO_400,
          404: ERRO_404,
          409: erro('Matricula ou e-mail ja cadastrado.'),
        },
      },
      delete: {
        tags: ['Usuarios'],
        summary: 'Remove um usuario',
        responses: {
          204: resposta('Usuario removido.'),
          400: ERRO_400,
          404: ERRO_404,
          409: erro('O usuario possui emprestimos registrados.'),
        },
      },
    },
    '/emprestimos': {
      get: {
        tags: ['Emprestimos'],
        summary: 'Lista os emprestimos',
        description: 'O status ATRASADO e calculado no momento da consulta.',
        parameters: [
          { name: 'usuarioId', in: 'query', schema: { type: 'integer', minimum: 1 } },
          { name: 'livroId', in: 'query', schema: { type: 'integer', minimum: 1 } },
          {
            name: 'status',
            in: 'query',
            schema: { type: 'string', enum: STATUS_EMPRESTIMO_VALIDOS },
          },
        ],
        responses: {
          200: resposta('Lista de emprestimos.', { type: 'array', items: ref('Emprestimo') }),
          400: ERRO_400,
        },
      },
      post: {
        tags: ['Emprestimos'],
        summary: 'Realiza um emprestimo',
        description:
          'Prazo de 7 dias para ALUNO e 14 dias para PROFESSOR. Bloqueado (409) quando o ' +
          'usuario ja tem 3 emprestimos em aberto, quando tem emprestimo atrasado ou quando ' +
          'o livro nao tem exemplar disponivel.',
        requestBody: { required: true, ...json(ref('EmprestimoEntrada')) },
        responses: {
          201: resposta('Emprestimo realizado.', ref('Emprestimo')),
          400: ERRO_400,
          404: erro('Usuario ou livro nao encontrado.'),
          409: erro('Limite de emprestimos, emprestimo atrasado ou livro sem exemplares.'),
        },
      },
    },
    '/emprestimos/{id}': {
      parameters: [parametroId('Id do emprestimo')],
      get: {
        tags: ['Emprestimos'],
        summary: 'Busca um emprestimo',
        responses: {
          200: resposta('Emprestimo encontrado.', ref('Emprestimo')),
          400: ERRO_400,
          404: ERRO_404,
        },
      },
    },
    '/emprestimos/{id}/devolucao': {
      parameters: [parametroId('Id do emprestimo')],
      patch: {
        tags: ['Emprestimos'],
        summary: 'Registra a devolucao',
        description: 'O exemplar volta ao acervo.',
        responses: {
          200: resposta('Devolucao registrada.', ref('Emprestimo')),
          400: ERRO_400,
          404: ERRO_404,
          409: erro('Emprestimo ja devolvido.'),
        },
      },
    },
  },
  components: {
    schemas: {
      LivroEntrada: {
        type: 'object',
        required: ['titulo', 'autor', 'isbn', 'categoria', 'quantidadeTotal'],
        properties: {
          titulo: { type: 'string', example: 'Clean Architecture' },
          autor: { type: 'string', example: 'Robert C. Martin' },
          isbn: { type: 'string', example: '9780134494166' },
          categoria: { type: 'string', example: 'Engenharia de Software' },
          quantidadeTotal: { type: 'integer', minimum: 1, example: 3 },
          sinopse: {
            type: 'string',
            maxLength: 600,
            description: 'Opcional. Texto exibido na contracapa.',
            example: 'Como organizar software em camadas independentes de frameworks.',
          },
        },
      },
      LivroAtualizacao: {
        type: 'object',
        description: 'Os mesmos campos do cadastro, todos opcionais (ao menos um).',
        properties: {
          titulo: { type: 'string' },
          autor: { type: 'string' },
          isbn: { type: 'string' },
          categoria: { type: 'string' },
          quantidadeTotal: { type: 'integer', minimum: 1 },
          sinopse: { type: 'string', maxLength: 600, description: 'Texto vazio apaga a sinopse.' },
        },
        example: { quantidadeTotal: 5 },
      },
      Livro: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          titulo: { type: 'string', example: 'Clean Architecture' },
          autor: { type: 'string', example: 'Robert C. Martin' },
          isbn: { type: 'string', example: '9780134494166' },
          categoria: { type: 'string', example: 'Engenharia de Software' },
          quantidadeTotal: { type: 'integer', example: 3 },
          quantidadeDisponivel: { type: 'integer', example: 2 },
          sinopse: { type: 'string', nullable: true },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      UsuarioEntrada: {
        type: 'object',
        required: ['nome', 'matricula', 'email', 'tipo'],
        properties: {
          nome: { type: 'string', example: 'Ana Souza' },
          matricula: { type: 'string', example: '2026001' },
          email: { type: 'string', format: 'email', example: 'ana@email.com' },
          tipo: { type: 'string', enum: TIPOS_USUARIO_VALIDOS, example: 'ALUNO' },
        },
      },
      UsuarioAtualizacao: {
        type: 'object',
        description: 'Os mesmos campos do cadastro, todos opcionais (ao menos um).',
        properties: {
          nome: { type: 'string' },
          matricula: { type: 'string' },
          email: { type: 'string', format: 'email' },
          tipo: { type: 'string', enum: TIPOS_USUARIO_VALIDOS },
        },
        example: { tipo: 'PROFESSOR' },
      },
      Usuario: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          nome: { type: 'string', example: 'Ana Souza' },
          matricula: { type: 'string', example: '2026001' },
          email: { type: 'string', example: 'ana@email.com' },
          tipo: { type: 'string', enum: TIPOS_USUARIO_VALIDOS, example: 'ALUNO' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      EmprestimoEntrada: {
        type: 'object',
        required: ['livroId', 'usuarioId'],
        properties: {
          livroId: { type: 'integer', minimum: 1, example: 1 },
          usuarioId: { type: 'integer', minimum: 1, example: 1 },
        },
      },
      Emprestimo: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          livroId: { type: 'integer', example: 1 },
          usuarioId: { type: 'integer', example: 1 },
          dataEmprestimo: { type: 'string', format: 'date-time' },
          dataDevolucaoPrevista: { type: 'string', format: 'date-time' },
          dataDevolucaoReal: { type: 'string', format: 'date-time', nullable: true },
          status: { type: 'string', enum: STATUS_EMPRESTIMO_VALIDOS, example: 'ATIVO' },
          diasDeAtraso: { type: 'integer', example: 0 },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      Erro: {
        type: 'object',
        required: ['erro'],
        properties: {
          erro: { type: 'string', example: 'Livro nao encontrado.' },
          detalhes: {
            type: 'array',
            description: 'Presente apenas em erros de validacao.',
            items: {
              type: 'object',
              properties: {
                campo: { type: 'string', nullable: true, example: 'quantidadeTotal' },
                mensagem: { type: 'string', example: 'O campo quantidadeTotal e obrigatorio.' },
              },
            },
          },
        },
      },
    },
  },
};

module.exports = { openapi };
