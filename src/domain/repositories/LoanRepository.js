const { AppError } = require('../../utils/errors/AppError');

/**
 * REPOSITORY - abstracao (contrato) do repositorio de emprestimos.
 *
 * Emprestar e devolver alteram DOIS registros ao mesmo tempo: o emprestimo e o
 * estoque do livro. Por isso `registrarEmprestimo` e `registrarDevolucao`
 * recebem as duas entidades e a implementacao deve grava-las de forma atomica
 * (tudo ou nada). Assim o estoque nunca fica inconsistente se algo falhar no meio.
 */
class LoanRepository {
  /**
   * @param {{ usuarioId?: number, livroId?: number }} filtros
   * @returns {Promise<import('../entities/Loan').Loan[]>}
   */
  async findAll(_filtros = {}) {
    throw new AppError('findAll() deve ser implementado pelo repositorio concreto.', 500);
  }

  /** @returns {Promise<import('../entities/Loan').Loan|null>} */
  async findById(_id) {
    throw new AppError('findById() deve ser implementado pelo repositorio concreto.', 500);
  }

  /**
   * Emprestimos ainda nao devolvidos do usuario (ativos ou atrasados).
   * Base das REGRAS 1 e 3.
   * @returns {Promise<import('../entities/Loan').Loan[]>}
   */
  async findNaoDevolvidosByUsuarioId(_usuarioId) {
    throw new AppError(
      'findNaoDevolvidosByUsuarioId() deve ser implementado pelo repositorio concreto.',
      500
    );
  }

  /** O livro possui algum emprestimo registrado (devolvido ou nao)? */
  async existsByLivroId(_livroId) {
    throw new AppError('existsByLivroId() deve ser implementado pelo repositorio concreto.', 500);
  }

  /** O usuario possui algum emprestimo registrado (devolvido ou nao)? */
  async existsByUsuarioId(_usuarioId) {
    throw new AppError('existsByUsuarioId() deve ser implementado pelo repositorio concreto.', 500);
  }

  /**
   * Grava o novo emprestimo e a baixa no estoque do livro na mesma transacao.
   * @returns {Promise<import('../entities/Loan').Loan>} emprestimo criado, com id.
   */
  async registrarEmprestimo(_loan, _book) {
    throw new AppError(
      'registrarEmprestimo() deve ser implementado pelo repositorio concreto.',
      500
    );
  }

  /**
   * Grava a devolucao e o retorno do exemplar ao estoque na mesma transacao.
   * @returns {Promise<import('../entities/Loan').Loan>} emprestimo atualizado.
   */
  async registrarDevolucao(_loan, _book) {
    throw new AppError(
      'registrarDevolucao() deve ser implementado pelo repositorio concreto.',
      500
    );
  }
}

module.exports = { LoanRepository };
