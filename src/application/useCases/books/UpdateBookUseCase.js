const { AppError } = require('../../../utils/errors/AppError');

/**
 * Atualiza os dados de um livro. Apenas os campos enviados sao alterados.
 *
 * A quantidadeDisponivel nunca e definida diretamente: ao mudar a
 * quantidadeTotal, a propria entidade recalcula os exemplares livres e
 * impede reduzir abaixo do que esta emprestado.
 */
class UpdateBookUseCase {
  constructor({ bookRepository }) {
    this.bookRepository = bookRepository;
  }

  async execute(id, { titulo, autor, isbn, categoria, quantidadeTotal, sinopse }) {
    const livro = await this.bookRepository.findById(id);
    if (!livro) {
      throw new AppError('Livro nao encontrado.', 404);
    }

    if (isbn !== undefined && isbn !== livro.isbn) {
      const livroComMesmoIsbn = await this.bookRepository.findByIsbn(isbn);
      if (livroComMesmoIsbn) {
        throw new AppError(`Ja existe um livro cadastrado com o ISBN ${isbn}.`, 409);
      }
      livro.isbn = isbn;
    }

    if (titulo !== undefined) livro.titulo = titulo;
    if (autor !== undefined) livro.autor = autor;
    if (categoria !== undefined) livro.categoria = categoria;
    // Texto vazio apaga a sinopse.
    if (sinopse !== undefined) livro.sinopse = sinopse || null;
    if (quantidadeTotal !== undefined) livro.alterarQuantidadeTotal(quantidadeTotal);

    return this.bookRepository.update(livro);
  }
}

module.exports = { UpdateBookUseCase };
