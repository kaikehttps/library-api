const { z } = require('zod');
const { STATUS_EMPRESTIMO_VALIDOS } = require('../../domain/entities/Loan');
const { inteiroPositivo, inteiroPositivoDaQuery } = require('./camposComuns');

/** Corpo de POST /emprestimos. */
const createLoanSchema = z.object({
  livroId: inteiroPositivo('livroId'),
  usuarioId: inteiroPositivo('usuarioId'),
});

/** Query string de GET /emprestimos: todos os filtros sao opcionais. */
const listLoansQuerySchema = z.object({
  usuarioId: inteiroPositivoDaQuery('usuarioId').optional(),
  livroId: inteiroPositivoDaQuery('livroId').optional(),
  status: z
    .enum(STATUS_EMPRESTIMO_VALIDOS, {
      errorMap: () => ({
        message: `O campo status deve ser: ${STATUS_EMPRESTIMO_VALIDOS.join(', ')}.`,
      }),
    })
    .optional(),
});

module.exports = { createLoanSchema, listLoansQuerySchema };
