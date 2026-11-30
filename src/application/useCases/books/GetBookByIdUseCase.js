const { AppError } = require('../../../utils/errors/AppError');

/** Busca um livro pelo id (404 se nao existir). */
class GetBookByIdUseCase {
  constructor({ bookRepository }) {
    this.bookRepository = bookRepository;
  }

  async execute(id) {
    const livro = await this.bookRepository.findById(id);
    if (!livro) {
      throw new AppError('Livro nao encontrado.', 404);
    }
    return livro;
  }
}

module.exports = { GetBookByIdUseCase };
