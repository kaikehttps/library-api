const { AppError } = require('../../../utils/errors/AppError');

/** Registra a devolucao de um emprestimo e devolve o exemplar ao acervo. */
class ReturnLoanUseCase {
  constructor({ loanRepository, bookRepository }) {
    this.loanRepository = loanRepository;
    this.bookRepository = bookRepository;
  }

  async execute(id, dataDevolucao = new Date()) {
    const emprestimo = await this.loanRepository.findById(id);
    if (!emprestimo) {
      throw new AppError('Emprestimo nao encontrado.', 404);
    }

    // REGRA 7: lanca 409 se ja foi devolvido (antes de mexer no estoque).
    emprestimo.devolver(dataDevolucao);

    const livro = await this.bookRepository.findById(emprestimo.livroId);
    // REGRA 6: o exemplar volta ao acervo.
    livro.devolverExemplar();

    return this.loanRepository.registrarDevolucao(emprestimo, livro);
  }
}

module.exports = { ReturnLoanUseCase };
