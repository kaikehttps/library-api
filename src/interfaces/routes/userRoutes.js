const { Router } = require('express');
const { asyncHandler } = require('../middlewares/asyncHandler');

/** Rotas de /usuarios. */
function userRoutes(userController) {
  const router = Router();

  router.get(
    '/',
    asyncHandler((req, res) => userController.list(req, res))
  );
  router.get(
    '/:id',
    asyncHandler((req, res) => userController.getById(req, res))
  );
  router.post(
    '/',
    asyncHandler((req, res) => userController.create(req, res))
  );
  router.put(
    '/:id',
    asyncHandler((req, res) => userController.update(req, res))
  );
  router.delete(
    '/:id',
    asyncHandler((req, res) => userController.delete(req, res))
  );

  return router;
}

module.exports = { userRoutes };
