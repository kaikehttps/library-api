const express = require('express');
const { buildContainer } = require('./config/container');
const { routes } = require('./interfaces/routes');
const { notFound } = require('./interfaces/middlewares/notFound');
const { errorHandler } = require('./interfaces/middlewares/errorHandler');

/**
 * Monta o app Express sem abrir porta. Separado do server.js para que os
 * testes de integracao (Supertest) usem o app diretamente.
 */
function createApp(dependencias) {
  const app = express();

  app.use(express.json());
  app.use(routes(buildContainer(dependencias)));
  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
