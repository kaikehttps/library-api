const { Router } = require('express');
const { asyncHandler } = require('../middlewares/asyncHandler');
const { validate } = require('../middlewares/validate');
const { createLoanSchema, listLoansQuerySchema } = require('../validators/loanSchemas');

/** Rotas de /emprestimos. Emprestimo nao e editado nem apagado: so criado e devolvido. */
function loanRoutes(loanController) {
  const router = Router();

  router.get(
    '/',
    validate({ query: listLoansQuerySchema }),
    asyncHandler((req, res) => loanController.list(req, res))
  );
  router.get(
    '/:id',
    asyncHandler((req, res) => loanController.getById(req, res))
  );
  router.post(
    '/',
    validate({ body: createLoanSchema }),
    asyncHandler((req, res) => loanController.create(req, res))
  );
  router.patch(
    '/:id/devolucao',
    asyncHandler((req, res) => loanController.devolver(req, res))
  );

  return router;
}

module.exports = { loanRoutes };
