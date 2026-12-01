const { CreateLoanUseCase } = require('../../../src/application/useCases/loans/CreateLoanUseCase');
const { ReturnLoanUseCase } = require('../../../src/application/useCases/loans/ReturnLoanUseCase');
const { Book } = require('../../../src/domain/entities/Book');
const { User, TIPOS_USUARIO } = require('../../../src/domain/entities/User');
const { AppError } = require('../../../src/utils/errors/AppError');
const { criarRepositoriosEmMemoria } = require('../../helpers/inMemoryRepositories');

/**
 * REGRA 3 - desenvolvida com TDD.
 * "Usuario com emprestimo atrasado nao pode realizar novo emprestimo."
 *
 * As datas sao passadas explicitamente ao Use Case para que o teste nao
 * dependa do relogio da maquina.
 */
describe('CreateLoanUseCase - Regra 3 (bloqueio por atraso)', () => {
  const DIA_1 = new Date('2026-03-01T12:00:00Z');
  const DIA_5 = new Date('2026-03-05T12:00:00Z');
  const DIA_20 = new Date('2026-03-20T12:00:00Z'); // depois do prazo de 7 dias do aluno

  let repos;
  let createLoan;
  let returnLoan;
  let aluno;
  let livroA;
  let livroB;

  beforeEach(async () => {
    repos = criarRepositoriosEmMemoria();
    createLoan = new CreateLoanUseCase(repos);
    returnLoan = new ReturnLoanUseCase(repos);

    aluno = await repos.userRepository.create(
      new User({ nome: 'Ana', matricula: 'A1', email: 'ana@x.com', tipo: TIPOS_USUARIO.ALUNO })
    );
    livroA = await repos.bookRepository.create(
      new Book({ titulo: 'A', autor: 'X', isbn: '111', categoria: 'C', quantidadeTotal: 2 })
    );
    livroB = await repos.bookRepository.create(
      new Book({ titulo: 'B', autor: 'Y', isbn: '222', categoria: 'C', quantidadeTotal: 2 })
    );
  });

  it('bloqueia novo emprestimo (409) quando o usuario tem emprestimo atrasado', async () => {
    await createLoan.execute({ livroId: livroA.id, usuarioId: aluno.id }, DIA_1);

    const tentativa = createLoan.execute({ livroId: livroB.id, usuarioId: aluno.id }, DIA_20);

    await expect(tentativa).rejects.toBeInstanceOf(AppError);
    await expect(tentativa).rejects.toMatchObject({ statusCode: 409 });
    await expect(tentativa).rejects.toThrow(/atrasado/i);
  });

  it('nao da baixa no estoque quando o emprestimo e bloqueado por atraso', async () => {
    await createLoan.execute({ livroId: livroA.id, usuarioId: aluno.id }, DIA_1);

    await expect(
      createLoan.execute({ livroId: livroB.id, usuarioId: aluno.id }, DIA_20)
    ).rejects.toThrow();

    const livroBDepois = await repos.bookRepository.findById(livroB.id);
    expect(livroBDepois.quantidadeDisponivel).toBe(2);
  });

  it('permite novo emprestimo quando o emprestimo em aberto ainda esta no prazo', async () => {
    await createLoan.execute({ livroId: livroA.id, usuarioId: aluno.id }, DIA_1);

    const emprestimo = await createLoan.execute({ livroId: livroB.id, usuarioId: aluno.id }, DIA_5);

    expect(emprestimo.id).toBeDefined();
    expect(emprestimo.livroId).toBe(livroB.id);
  });

  it('permite novo emprestimo depois que o emprestimo atrasado e devolvido', async () => {
    const atrasado = await createLoan.execute({ livroId: livroA.id, usuarioId: aluno.id }, DIA_1);
    await returnLoan.execute(atrasado.id, DIA_20);

    const emprestimo = await createLoan.execute(
      { livroId: livroB.id, usuarioId: aluno.id },
      DIA_20
    );

    expect(emprestimo.id).toBeDefined();
  });
});
