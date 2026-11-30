const { Router } = require('express');
const { bookRoutes } = require('./bookRoutes');
const { userRoutes } = require('./userRoutes');
const { loanRoutes } = require('./loanRoutes');

/** Agrupa todas as rotas da API. */
function routes({ bookController, userController, loanController }) {
  const router = Router();

  router.use('/livros', bookRoutes(bookController));
  router.use('/usuarios', userRoutes(userController));
  router.use('/emprestimos', loanRoutes(loanController));

  return router;
}

module.exports = { routes };
