const { Book } = require('../../src/domain/entities/Book');
const { User } = require('../../src/domain/entities/User');
const { Loan, STATUS_EMPRESTIMO } = require('../../src/domain/entities/Loan');
const { BookRepository } = require('../../src/domain/repositories/BookRepository');
const { UserRepository } = require('../../src/domain/repositories/UserRepository');
const { LoanRepository } = require('../../src/domain/repositories/LoanRepository');

/**
 * Repositorios em memoria usados nos testes.
 *
 * Implementam os MESMOS contratos dos repositorios Prisma, entao os Use Cases
 * (e o app inteiro, via createApp) funcionam sem banco de dados. E o DIP na
 * pratica: trocar a infraestrutura sem tocar em nenhuma regra de negocio.
 *
 * Cada metodo devolve uma COPIA da entidade, como o Prisma faria: alterar o
 * objeto recebido nao altera o "banco" ate que `update`/`registrar*` seja chamado.
 */

class InMemoryBookRepository extends BookRepository {
  constructor() {
    super();
    this.registros = [];
    this.proximoId = 1;
  }

  async findAll() {
    return this.registros.map((registro) => new Book(registro));
  }

  async findById(id) {
    const registro = this.registros.find((livro) => livro.id === id);
    return registro ? new Book(registro) : null;
  }

  async findByIsbn(isbn) {
    const registro = this.registros.find((livro) => livro.isbn === isbn);
    return registro ? new Book(registro) : null;
  }

  async create(book) {
    const agora = new Date();
    const registro = { ...book, id: this.proximoId++, createdAt: agora, updatedAt: agora };
    this.registros.push(registro);
    return new Book(registro);
  }

  async update(book) {
    const indice = this.registros.findIndex((livro) => livro.id === book.id);
    this.registros[indice] = { ...book, updatedAt: new Date() };
    return new Book(this.registros[indice]);
  }

  async delete(id) {
    this.registros = this.registros.filter((livro) => livro.id !== id);
  }
}

class InMemoryUserRepository extends UserRepository {
  constructor() {
    super();
    this.registros = [];
    this.proximoId = 1;
  }

  async findAll() {
    return this.registros.map((registro) => new User(registro));
  }

  async findById(id) {
    const registro = this.registros.find((usuario) => usuario.id === id);
    return registro ? new User(registro) : null;
  }

  async findByMatricula(matricula) {
    const registro = this.registros.find((usuario) => usuario.matricula === matricula);
    return registro ? new User(registro) : null;
  }

  async findByEmail(email) {
    const registro = this.registros.find((usuario) => usuario.email === email);
    return registro ? new User(registro) : null;
  }

  async create(user) {
    const agora = new Date();
    const registro = { ...user, id: this.proximoId++, createdAt: agora, updatedAt: agora };
    this.registros.push(registro);
    return new User(registro);
  }

  async update(user) {
    const indice = this.registros.findIndex((usuario) => usuario.id === user.id);
    this.registros[indice] = { ...user, updatedAt: new Date() };
    return new User(this.registros[indice]);
  }

  async delete(id) {
    this.registros = this.registros.filter((usuario) => usuario.id !== id);
  }
}

class InMemoryLoanRepository extends LoanRepository {
  /** Recebe o repositorio de livros para gravar o estoque junto, como a transacao do Prisma. */
  constructor(bookRepository) {
    super();
    this.bookRepository = bookRepository;
    this.registros = [];
    this.proximoId = 1;
  }

  async findAll({ usuarioId, livroId } = {}) {
    return this.registros
      .filter((loan) => usuarioId === undefined || loan.usuarioId === usuarioId)
      .filter((loan) => livroId === undefined || loan.livroId === livroId)
      .map((registro) => new Loan(registro));
  }

  async findById(id) {
    const registro = this.registros.find((loan) => loan.id === id);
    return registro ? new Loan(registro) : null;
  }

  async findNaoDevolvidosByUsuarioId(usuarioId) {
    return this.registros
      .filter((loan) => loan.usuarioId === usuarioId && loan.status !== STATUS_EMPRESTIMO.DEVOLVIDO)
      .map((registro) => new Loan(registro));
  }

  async existsByLivroId(livroId) {
    return this.registros.some((loan) => loan.livroId === livroId);
  }

  async existsByUsuarioId(usuarioId) {
    return this.registros.some((loan) => loan.usuarioId === usuarioId);
  }

  async registrarEmprestimo(loan, book) {
    await this.bookRepository.update(book);
    const agora = new Date();
    const registro = { ...loan, id: this.proximoId++, createdAt: agora, updatedAt: agora };
    this.registros.push(registro);
    return new Loan(registro);
  }

  async registrarDevolucao(loan, book) {
    await this.bookRepository.update(book);
    const indice = this.registros.findIndex((registro) => registro.id === loan.id);
    this.registros[indice] = { ...loan, updatedAt: new Date() };
    return new Loan(this.registros[indice]);
  }
}

/** Cria os tres repositorios ja ligados entre si (formato aceito por buildContainer/createApp). */
function criarRepositoriosEmMemoria() {
  const bookRepository = new InMemoryBookRepository();
  const userRepository = new InMemoryUserRepository();
  const loanRepository = new InMemoryLoanRepository(bookRepository);
  return { bookRepository, userRepository, loanRepository };
}

module.exports = {
  InMemoryBookRepository,
  InMemoryUserRepository,
  InMemoryLoanRepository,
  criarRepositoriosEmMemoria,
};
