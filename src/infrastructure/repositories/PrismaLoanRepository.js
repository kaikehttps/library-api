const prisma = require('../database/prisma');
const { Loan, STATUS_EMPRESTIMO } = require('../../domain/entities/Loan');
const { LoanRepository } = require('../../domain/repositories/LoanRepository');

/** Converte o registro do Prisma na entidade de dominio. */
function toEntity(registro) {
  return registro ? new Loan(registro) : null;
}

/** Converte a entidade nos campos gravaveis da tabela `loans`. */
function toData(loan) {
  return {
    livroId: loan.livroId,
    usuarioId: loan.usuarioId,
    dataEmprestimo: loan.dataEmprestimo,
    dataDevolucaoPrevista: loan.dataDevolucaoPrevista,
    dataDevolucaoReal: loan.dataDevolucaoReal,
    status: loan.status,
  };
}

/** Implementacao do LoanRepository usando Prisma + SQLite. */
class PrismaLoanRepository extends LoanRepository {
  constructor(prismaClient = prisma) {
    super();
    this.prisma = prismaClient;
  }

  async findAll({ usuarioId, livroId } = {}) {
    const registros = await this.prisma.loan.findMany({
      where: { usuarioId, livroId },
      orderBy: { id: 'asc' },
    });
    return registros.map(toEntity);
  }

  async findById(id) {
    return toEntity(await this.prisma.loan.findUnique({ where: { id } }));
  }

  async findNaoDevolvidosByUsuarioId(usuarioId) {
    const registros = await this.prisma.loan.findMany({
      where: { usuarioId, status: { not: STATUS_EMPRESTIMO.DEVOLVIDO } },
    });
    return registros.map(toEntity);
  }

  async existsByLivroId(livroId) {
    return (await this.prisma.loan.count({ where: { livroId } })) > 0;
  }

  async existsByUsuarioId(usuarioId) {
    return (await this.prisma.loan.count({ where: { usuarioId } })) > 0;
  }

  async registrarEmprestimo(loan, book) {
    // $transaction com array: ou as duas operacoes sao gravadas, ou nenhuma.
    const [, criado] = await this.prisma.$transaction([
      this.prisma.book.update({
        where: { id: book.id },
        data: { quantidadeDisponivel: book.quantidadeDisponivel },
      }),
      this.prisma.loan.create({ data: toData(loan) }),
    ]);
    return toEntity(criado);
  }

  async registrarDevolucao(loan, book) {
    const [, atualizado] = await this.prisma.$transaction([
      this.prisma.book.update({
        where: { id: book.id },
        data: { quantidadeDisponivel: book.quantidadeDisponivel },
      }),
      this.prisma.loan.update({ where: { id: loan.id }, data: toData(loan) }),
    ]);
    return toEntity(atualizado);
  }
}

module.exports = { PrismaLoanRepository };
