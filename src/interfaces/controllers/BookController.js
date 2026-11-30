const { parseId } = require('./parseId');

/**
 * Controller de livros: traduz HTTP <-> Use Case.
 *
 * Nao contem regra de negocio. Le os dados da requisicao, chama o Use Case
 * correspondente e escolhe o status HTTP da resposta. Erros sobem para o
 * errorHandler via asyncHandler.
 */
class BookController {
  constructor({ createBook, listBooks, getBookById, updateBook, deleteBook }) {
    this.createBook = createBook;
    this.listBooks = listBooks;
    this.getBookById = getBookById;
    this.updateBook = updateBook;
    this.deleteBook = deleteBook;
  }

  async create(req, res) {
    const livro = await this.createBook.execute(req.body);
    res.status(201).json(livro);
  }

  async list(req, res) {
    res.json(await this.listBooks.execute());
  }

  async getById(req, res) {
    res.json(await this.getBookById.execute(parseId(req.params.id)));
  }

  async update(req, res) {
    res.json(await this.updateBook.execute(parseId(req.params.id), req.body));
  }

  async delete(req, res) {
    await this.deleteBook.execute(parseId(req.params.id));
    res.status(204).send();
  }
}

module.exports = { BookController };
