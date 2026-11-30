const prisma = require('../database/prisma');
const { User } = require('../../domain/entities/User');
const { UserRepository } = require('../../domain/repositories/UserRepository');

/** Converte o registro do Prisma na entidade de dominio. */
function toEntity(registro) {
  return registro ? new User(registro) : null;
}

/** Converte a entidade nos campos gravaveis da tabela `users`. */
function toData(user) {
  return {
    nome: user.nome,
    matricula: user.matricula,
    email: user.email,
    tipo: user.tipo,
  };
}

/** Implementacao do UserRepository usando Prisma + SQLite. */
class PrismaUserRepository extends UserRepository {
  constructor(prismaClient = prisma) {
    super();
    this.prisma = prismaClient;
  }

  async findAll() {
    const registros = await this.prisma.user.findMany({ orderBy: { id: 'asc' } });
    return registros.map(toEntity);
  }

  async findById(id) {
    return toEntity(await this.prisma.user.findUnique({ where: { id } }));
  }

  async findByMatricula(matricula) {
    return toEntity(await this.prisma.user.findUnique({ where: { matricula } }));
  }

  async findByEmail(email) {
    return toEntity(await this.prisma.user.findUnique({ where: { email } }));
  }

  async create(user) {
    return toEntity(await this.prisma.user.create({ data: toData(user) }));
  }

  async update(user) {
    return toEntity(await this.prisma.user.update({ where: { id: user.id }, data: toData(user) }));
  }

  async delete(id) {
    await this.prisma.user.delete({ where: { id } });
  }
}

module.exports = { PrismaUserRepository };
