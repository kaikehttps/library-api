const { AppError } = require('../../../utils/errors/AppError');

/**
 * Remove um livro do acervo.
 *
 * Livro com emprestimos registrados nao pode ser apagado (o banco tambem
 * bloqueia com ON DELETE RESTRICT); aqui a regra vira um 409 com mensagem clara.
 */
class DeleteBookUseCase {
  constructor({ bookRepository, loanRepository }) {
    this.bookRepository = bookRepository;
    this.loanRepository = loanRepository;
  }

  async execute(id) {
    const livro = await this.bookRepository.findById(id);
    if (!livro) {
      throw new AppError('Livro nao encontrado.', 404);
    }

    if (await this.loanRepository.existsByLivroId(id)) {
      throw new AppError(
        'Nao e possivel remover um livro que possui emprestimos registrados.',
        409
      );
    }

    await this.bookRepository.delete(id);
  }
}

module.exports = { DeleteBookUseCase };
