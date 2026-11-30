const { AppError } = require('../../../utils/errors/AppError');

/** Busca um emprestimo pelo id (404 se nao existir). */
class GetLoanByIdUseCase {
  constructor({ loanRepository }) {
    this.loanRepository = loanRepository;
  }

  async execute(id) {
    const emprestimo = await this.loanRepository.findById(id);
    if (!emprestimo) {
      throw new AppError('Emprestimo nao encontrado.', 404);
    }
    return emprestimo;
  }
}

module.exports = { GetLoanByIdUseCase };
