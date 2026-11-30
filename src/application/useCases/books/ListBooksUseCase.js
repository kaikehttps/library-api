/** Lista todos os livros do acervo. */
class ListBooksUseCase {
  constructor({ bookRepository }) {
    this.bookRepository = bookRepository;
  }

  async execute() {
    return this.bookRepository.findAll();
  }
}

module.exports = { ListBooksUseCase };
