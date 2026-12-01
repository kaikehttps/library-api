const { Router } = require('express');
const { asyncHandler } = require('../middlewares/asyncHandler');
const { validate } = require('../middlewares/validate');
const { createBookSchema, updateBookSchema } = require('../validators/bookSchemas');

/** Rotas de /livros. Recebe o controller pronto (montado em src/config/container.js). */
function bookRoutes(bookController) {
  const router = Router();

  router.get(
    '/',
    asyncHandler((req, res) => bookController.list(req, res))
  );
  router.get(
    '/:id',
    asyncHandler((req, res) => bookController.getById(req, res))
  );
  router.post(
    '/',
    validate({ body: createBookSchema }),
    asyncHandler((req, res) => bookController.create(req, res))
  );
  router.put(
    '/:id',
    validate({ body: updateBookSchema }),
    asyncHandler((req, res) => bookController.update(req, res))
  );
  router.delete(
    '/:id',
    asyncHandler((req, res) => bookController.delete(req, res))
  );

  return router;
}

module.exports = { bookRoutes };
