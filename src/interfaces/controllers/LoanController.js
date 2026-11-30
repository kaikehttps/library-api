const { parseId } = require('./parseId');

/**
 * Formato de saida de um emprestimo.
 *
 * O status gravado no banco so conhece ATIVO e DEVOLVIDO; aqui ele e trocado
 * pelo status efetivo do momento da consulta (REGRA 8), junto com os dias de atraso.
 */
function toResponse(emprestimo, dataReferencia = new Date()) {
  return {
    ...emprestimo,
    status: emprestimo.statusAtual(dataReferencia),
    diasDeAtraso: emprestimo.diasDeAtraso(dataReferencia),
  };
}

/** Controller de emprestimos: traduz HTTP <-> Use Case, sem regra de negocio. */
class LoanController {
  constructor({ createLoan, returnLoan, listLoans, getLoanById }) {
    this.createLoan = createLoan;
    this.returnLoan = returnLoan;
    this.listLoans = listLoans;
    this.getLoanById = getLoanById;
  }

  async create(req, res) {
    const { livroId, usuarioId } = req.body ?? {};
    const emprestimo = await this.createLoan.execute({
      livroId: parseId(livroId, 'livroId'),
      usuarioId: parseId(usuarioId, 'usuarioId'),
    });
    res.status(201).json(toResponse(emprestimo));
  }

  async list(req, res) {
    const { usuarioId, livroId, status } = req.query;
    const emprestimos = await this.listLoans.execute({
      usuarioId: usuarioId === undefined ? undefined : parseId(usuarioId, 'usuarioId'),
      livroId: livroId === undefined ? undefined : parseId(livroId, 'livroId'),
      status,
    });
    res.json(emprestimos.map((emprestimo) => toResponse(emprestimo)));
  }

  async getById(req, res) {
    res.json(toResponse(await this.getLoanById.execute(parseId(req.params.id))));
  }

  async devolver(req, res) {
    res.json(toResponse(await this.returnLoan.execute(parseId(req.params.id))));
  }
}

module.exports = { LoanController };
