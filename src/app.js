const path = require('path');
const express = require('express');
const swaggerUi = require('swagger-ui-express');
const { openapi } = require('./docs/openapi');
const { buildContainer } = require('./config/container');
const { routes } = require('./interfaces/routes');
const { notFound } = require('./interfaces/middlewares/notFound');
const { errorHandler } = require('./interfaces/middlewares/errorHandler');
const { cors } = require('./interfaces/middlewares/cors');

const PASTA_FRONTEND = path.join(__dirname, '..', 'frontend');

/**
 * Monta o app Express sem abrir porta. Separado do server.js para que os
 * testes de integracao (Supertest) usem o app diretamente.
 */
function createApp(dependencias) {
  const app = express();

  app.use(cors);
  app.use(express.json());

  // Documentacao interativa (Swagger UI) e a especificacao em JSON.
  app.get('/api-docs.json', (req, res) => res.json(openapi));
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openapi));

  app.use(routes(buildContainer(dependencias)));

  // Front-end estatico servido na raiz: mesma origem da API, entao funciona sem CORS.
  app.use(express.static(PASTA_FRONTEND));

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
