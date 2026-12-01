const fs = require('fs');
const path = require('path');
const { openapi } = require('./src/docs/openapi');

/**
 * `npm run swagger`: exporta a especificacao OpenAPI para swagger.json.
 *
 * A API nao precisa deste arquivo (ela serve a especificacao direto de
 * src/docs/openapi.js em /api-docs); ele existe para importar a documentacao
 * em ferramentas como Postman e Insomnia.
 */
const destino = path.join(__dirname, 'swagger.json');
fs.writeFileSync(destino, `${JSON.stringify(openapi, null, 2)}\n`);
console.log(`Especificacao OpenAPI gerada em ${destino}`);
