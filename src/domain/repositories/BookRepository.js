const { AppError } = require('../../utils/errors/AppError');

/**
 * REPOSITORY - abstracao (contrato) do repositorio de livros.
 *
 * DIP: os Use Cases dependem DESTA classe, nunca do Prisma. Quem implementa o
 * contrato e a infraestrutura (PrismaBookRepository). Trocar SQLite por outro
 * banco, ou usar um repositorio em memoria nos testes, nao altera nenhum Use Case.
 *
 * Todos os metodos trabalham com a entidade de dominio Book, e nao com o
 * formato de dados do banco.
 */
class BookRepository {
  /** @returns {Promise<import('../entities/Book').Book[]>} */
  async findAll() {
    throw new AppError('findAll() deve ser implementado pelo repositorio concreto.', 500);
  }

  /** @returns {Promise<import('../entities/Book').Book|null>} */
  async findById(_id) {
    throw new AppError('findById() deve ser implementado pelo repositorio concreto.', 500);
  }

  /** @returns {Promise<import('../entities/Book').Book|null>} */
  async findByIsbn(_isbn) {
    throw new AppError('findByIsbn() deve ser implementado pelo repositorio concreto.', 500);
  }

  /** @returns {Promise<import('../entities/Book').Book>} livro criado, com id. */
  async create(_book) {
    throw new AppError('create() deve ser implementado pelo repositorio concreto.', 500);
  }

  /** @returns {Promise<import('../entities/Book').Book>} livro atualizado. */
  async update(_book) {
    throw new AppError('update() deve ser implementado pelo repositorio concreto.', 500);
  }

  /** @returns {Promise<void>} */
  async delete(_id) {
    throw new AppError('delete() deve ser implementado pelo repositorio concreto.', 500);
  }
}

module.exports = { BookRepository };
