const { STATUS_EMPRESTIMO_VALIDOS } = require('../../../domain/entities/Loan');
const { AppError } = require('../../../utils/errors/AppError');

/**
 * Lista emprestimos, com filtros opcionais por usuario, livro e status.
 *
 * O filtro de status e aplicado em memoria porque ATRASADO nao e gravado no
 * banco: ele e derivado na hora por `Loan.statusAtual()` (REGRA 8).
 */
class ListLoansUseCase {
  constructor({ loanRepository }) {
    this.loanRepository = loanRepository;
  }

  async execute({ usuarioId, livroId, status } = {}, dataReferencia = new Date()) {
    if (status !== undefined && !STATUS_EMPRESTIMO_VALIDOS.includes(status)) {
      throw new AppError(`Status invalido. Use: ${STATUS_EMPRESTIMO_VALIDOS.join(', ')}.`, 400);
    }

    const emprestimos = await this.loanRepository.findAll({ usuarioId, livroId });
    if (status === undefined) return emprestimos;

    return emprestimos.filter((emprestimo) => emprestimo.statusAtual(dataReferencia) === status);
  }
}

module.exports = { ListLoansUseCase };
