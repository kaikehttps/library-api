const { CreateBookUseCase } = require('../../../src/application/useCases/books/CreateBookUseCase');
const { UpdateBookUseCase } = require('../../../src/application/useCases/books/UpdateBookUseCase');
const { DeleteBookUseCase } = require('../../../src/application/useCases/books/DeleteBookUseCase');
const {
  GetBookByIdUseCase,
} = require('../../../src/application/useCases/books/GetBookByIdUseCase');
const { CreateUserUseCase } = require('../../../src/application/useCases/users/CreateUserUseCase');
const { UpdateUserUseCase } = require('../../../src/application/useCases/users/UpdateUserUseCase');
const { DeleteUserUseCase } = require('../../../src/application/useCases/users/DeleteUserUseCase');
const {
  GetUserByIdUseCase,
} = require('../../../src/application/useCases/users/GetUserByIdUseCase');
const { CreateLoanUseCase } = require('../../../src/application/useCases/loans/CreateLoanUseCase');
const { criarRepositoriosEmMemoria } = require('../../helpers/inMemoryRepositories');

const DADOS_LIVRO = {
  titulo: 'Livro',
  autor: 'Autor',
  isbn: '111',
  categoria: 'C',
  quantidadeTotal: 3,
};
const DADOS_USUARIO = { nome: 'Ana', matricula: 'A1', email: 'ana@x.com', tipo: 'ALUNO' };

let repos;

beforeEach(() => {
  repos = criarRepositoriosEmMemoria();
});

describe('Use Cases de livro', () => {
  it('cadastra com todos os exemplares disponiveis', async () => {
    const livro = await new CreateBookUseCase(repos).execute(DADOS_LIVRO);
    expect(livro.id).toBe(1);
    expect(livro.quantidadeDisponivel).toBe(3);
  });

  it('nao cadastra ISBN repetido', async () => {
    const createBook = new CreateBookUseCase(repos);
    await createBook.execute(DADOS_LIVRO);
    await expect(createBook.execute(DADOS_LIVRO)).rejects.toMatchObject({ statusCode: 409 });
  });

  it('atualiza apenas os campos enviados', async () => {
    const livro = await new CreateBookUseCase(repos).execute(DADOS_LIVRO);
    const atualizado = await new UpdateBookUseCase(repos).execute(livro.id, { titulo: 'Novo' });
    expect(atualizado.titulo).toBe('Novo');
    expect(atualizado.autor).toBe('Autor');
  });

  it('nao atualiza para um ISBN de outro livro', async () => {
    const createBook = new CreateBookUseCase(repos);
    await createBook.execute(DADOS_LIVRO);
    const outro = await createBook.execute({ ...DADOS_LIVRO, isbn: '222' });
    await expect(
      new UpdateBookUseCase(repos).execute(outro.id, { isbn: '111' })
    ).rejects.toMatchObject({ statusCode: 409 });
  });

  it('retorna 404 ao buscar, atualizar ou remover livro inexistente', async () => {
    await expect(new GetBookByIdUseCase(repos).execute(9)).rejects.toMatchObject({
      statusCode: 404,
    });
    await expect(new UpdateBookUseCase(repos).execute(9, {})).rejects.toMatchObject({
      statusCode: 404,
    });
    await expect(new DeleteBookUseCase(repos).execute(9)).rejects.toMatchObject({
      statusCode: 404,
    });
  });

  it('nao remove livro com emprestimos registrados', async () => {
    const livro = await new CreateBookUseCase(repos).execute(DADOS_LIVRO);
    const usuario = await new CreateUserUseCase(repos).execute(DADOS_USUARIO);
    await new CreateLoanUseCase(repos).execute({ livroId: livro.id, usuarioId: usuario.id });

    await expect(new DeleteBookUseCase(repos).execute(livro.id)).rejects.toMatchObject({
      statusCode: 409,
    });
  });

  it('remove livro sem emprestimos', async () => {
    const livro = await new CreateBookUseCase(repos).execute(DADOS_LIVRO);
    await new DeleteBookUseCase(repos).execute(livro.id);
    expect(await repos.bookRepository.findById(livro.id)).toBeNull();
  });
});

describe('Use Cases de usuario', () => {
  it('cadastra um usuario', async () => {
    const usuario = await new CreateUserUseCase(repos).execute(DADOS_USUARIO);
    expect(usuario).toMatchObject({ id: 1, ...DADOS_USUARIO });
  });

  it('rejeita tipo invalido com 400', async () => {
    await expect(
      new CreateUserUseCase(repos).execute({ ...DADOS_USUARIO, tipo: 'VISITANTE' })
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  it('nao cadastra matricula nem e-mail repetidos', async () => {
    const createUser = new CreateUserUseCase(repos);
    await createUser.execute(DADOS_USUARIO);
    await expect(createUser.execute({ ...DADOS_USUARIO, email: 'outro@x.com' })).rejects.toThrow(
      /matricula/
    );
    await expect(createUser.execute({ ...DADOS_USUARIO, matricula: 'A2' })).rejects.toThrow(
      /e-mail/
    );
  });

  it('atualiza tipo, matricula, e-mail e nome', async () => {
    const usuario = await new CreateUserUseCase(repos).execute(DADOS_USUARIO);
    const atualizado = await new UpdateUserUseCase(repos).execute(usuario.id, {
      nome: 'Ana Lima',
      matricula: 'A9',
      email: 'ana.lima@x.com',
      tipo: 'PROFESSOR',
    });
    expect(atualizado).toMatchObject({
      nome: 'Ana Lima',
      matricula: 'A9',
      email: 'ana.lima@x.com',
      tipo: 'PROFESSOR',
    });
  });

  it('valida tipo e unicidade ao atualizar', async () => {
    const createUser = new CreateUserUseCase(repos);
    const updateUser = new UpdateUserUseCase(repos);
    await createUser.execute(DADOS_USUARIO);
    const outro = await createUser.execute({ ...DADOS_USUARIO, matricula: 'B1', email: 'b@x.com' });

    await expect(updateUser.execute(outro.id, { tipo: 'X' })).rejects.toMatchObject({
      statusCode: 400,
    });
    await expect(updateUser.execute(outro.id, { matricula: 'A1' })).rejects.toMatchObject({
      statusCode: 409,
    });
    await expect(updateUser.execute(outro.id, { email: 'ana@x.com' })).rejects.toMatchObject({
      statusCode: 409,
    });
  });

  it('retorna 404 para usuario inexistente', async () => {
    await expect(new GetUserByIdUseCase(repos).execute(9)).rejects.toMatchObject({
      statusCode: 404,
    });
    await expect(new UpdateUserUseCase(repos).execute(9, {})).rejects.toMatchObject({
      statusCode: 404,
    });
    await expect(new DeleteUserUseCase(repos).execute(9)).rejects.toMatchObject({
      statusCode: 404,
    });
  });

  it('nao remove usuario com emprestimos, mas remove usuario sem emprestimos', async () => {
    const livro = await new CreateBookUseCase(repos).execute(DADOS_LIVRO);
    const comEmprestimo = await new CreateUserUseCase(repos).execute(DADOS_USUARIO);
    const semEmprestimo = await new CreateUserUseCase(repos).execute({
      ...DADOS_USUARIO,
      matricula: 'B1',
      email: 'b@x.com',
    });
    await new CreateLoanUseCase(repos).execute({ livroId: livro.id, usuarioId: comEmprestimo.id });

    const deleteUser = new DeleteUserUseCase(repos);
    await expect(deleteUser.execute(comEmprestimo.id)).rejects.toMatchObject({ statusCode: 409 });
    await deleteUser.execute(semEmprestimo.id);
    expect(await repos.userRepository.findById(semEmprestimo.id)).toBeNull();
  });
});
