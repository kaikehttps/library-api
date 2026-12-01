const prisma = require('../database/prisma');
const { Book } = require('../../domain/entities/Book');
const { BookRepository } = require('../../domain/repositories/BookRepository');

/** Converte o registro do Prisma na entidade de dominio. */
function toEntity(registro) {
  return registro ? new Book(registro) : null;
}

/** Converte a entidade nos campos gravaveis da tabela `books`. */
function toData(book) {
  return {
    titulo: book.titulo,
    autor: book.autor,
    isbn: book.isbn,
    categoria: book.categoria,
    quantidadeTotal: book.quantidadeTotal,
    quantidadeDisponivel: book.quantidadeDisponivel,
    sinopse: book.sinopse,
  };
}

/**
 * Implementacao do BookRepository usando Prisma + SQLite.
 *
 * O PrismaClient e recebido pelo construtor (com a instancia unica como padrao)
 * para que os testes possam injetar outro cliente se precisarem.
 */
class PrismaBookRepository extends BookRepository {
  constructor(prismaClient = prisma) {
    super();
    this.prisma = prismaClient;
  }

  async findAll() {
    const registros = await this.prisma.book.findMany({ orderBy: { id: 'asc' } });
    return registros.map(toEntity);
  }

  async findById(id) {
    return toEntity(await this.prisma.book.findUnique({ where: { id } }));
  }

  async findByIsbn(isbn) {
    return toEntity(await this.prisma.book.findUnique({ where: { isbn } }));
  }

  async create(book) {
    return toEntity(await this.prisma.book.create({ data: toData(book) }));
  }

  async update(book) {
    return toEntity(await this.prisma.book.update({ where: { id: book.id }, data: toData(book) }));
  }

  async delete(id) {
    await this.prisma.book.delete({ where: { id } });
  }
}

module.exports = { PrismaBookRepository };
