const { Book } = require('../../../domain/entities/Book');
const { AppError } = require('../../../utils/errors/AppError');

/**
 * Cadastra um livro no acervo.
 *
 * DIP: recebe o repositorio pelo construtor e depende apenas do contrato
 * BookRepository, sem saber que por tras existe Prisma.
 */
class CreateBookUseCase {
  constructor({ bookRepository }) {
    this.bookRepository = bookRepository;
  }

  async execute({ titulo, autor, isbn, categoria, quantidadeTotal, sinopse }) {
    const livroComMesmoIsbn = await this.bookRepository.findByIsbn(isbn);
    if (livroComMesmoIsbn) {
      throw new AppError(`Ja existe um livro cadastrado com o ISBN ${isbn}.`, 409);
    }

    // quantidadeDisponivel nao vem do cliente: livro novo tem todos os exemplares livres.
    const livro = new Book({ titulo, autor, isbn, categoria, quantidadeTotal, sinopse });
    return this.bookRepository.create(livro);
  }
}

module.exports = { CreateBookUseCase };
