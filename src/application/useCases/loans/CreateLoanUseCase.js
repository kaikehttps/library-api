const { Loan, LIMITE_EMPRESTIMOS_ATIVOS } = require('../../../domain/entities/Loan');
const { LoanStrategyFactory } = require('../../../domain/strategies/LoanStrategyFactory');
const { AppError } = require('../../../utils/errors/AppError');

/**
 * Realiza um emprestimo.
 *
 * Orquestra as regras sem implementa-las: o estoque e responsabilidade do Book,
 * o prazo e da Strategy escolhida pela Factory. O Use Case so decide a ordem
 * das verificacoes e pede ao repositorio para gravar tudo de forma atomica.
 */
class CreateLoanUseCase {
  constructor({ loanRepository, bookRepository, userRepository }) {
    this.loanRepository = loanRepository;
    this.bookRepository = bookRepository;
    this.userRepository = userRepository;
  }

  /**
   * @param {{ livroId: number, usuarioId: number }} dados
   * @param {Date} dataEmprestimo injetavel para deixar o teste deterministico.
   */
  async execute({ livroId, usuarioId }, dataEmprestimo = new Date()) {
    const usuario = await this.userRepository.findById(usuarioId);
    if (!usuario) {
      throw new AppError('Usuario nao encontrado.', 404);
    }

    const livro = await this.bookRepository.findById(livroId);
    if (!livro) {
      throw new AppError('Livro nao encontrado.', 404);
    }

    const emprestimosEmAberto = await this.loanRepository.findNaoDevolvidosByUsuarioId(usuarioId);
    this.#garantirLimiteDeEmprestimos(emprestimosEmAberto);
    this.#garantirSemAtraso(emprestimosEmAberto, dataEmprestimo);

    // REGRAS 4 e 5: o proprio livro valida e da baixa no estoque.
    livro.emprestarExemplar();

    // REGRA 2: prazo definido pela Strategy, escolhida pela Factory.
    const estrategia = LoanStrategyFactory.create(usuario.tipo);
    const emprestimo = new Loan({
      livroId,
      usuarioId,
      dataEmprestimo,
      dataDevolucaoPrevista: estrategia.calcularDataDevolucao(dataEmprestimo),
    });

    return this.loanRepository.registrarEmprestimo(emprestimo, livro);
  }

  /** REGRA 1: no maximo 3 emprestimos ativos (atrasados tambem contam). */
  #garantirLimiteDeEmprestimos(emprestimosEmAberto) {
    if (emprestimosEmAberto.length >= LIMITE_EMPRESTIMOS_ATIVOS) {
      throw new AppError(
        `O usuario ja possui ${LIMITE_EMPRESTIMOS_ATIVOS} emprestimos ativos, que e o limite permitido.`,
        409
      );
    }
  }

  /**
   * REGRA 3 (desenvolvida com TDD): usuario com emprestimo atrasado nao pode
   * fazer novo emprestimo. O atraso e avaliado na data do novo emprestimo,
   * usando a propria entidade Loan (REGRA 8) - nada de comparar datas aqui.
   */
  #garantirSemAtraso(emprestimosEmAberto, dataReferencia) {
    if (emprestimosEmAberto.some((emprestimo) => emprestimo.estaAtrasado(dataReferencia))) {
      throw new AppError(
        'O usuario possui emprestimo atrasado e nao pode realizar novo emprestimo.',
        409
      );
    }
  }
}

module.exports = { CreateLoanUseCase };
