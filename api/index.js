/**
 * Entrada serverless da Vercel: exporta o app Express (sem abrir porta).
 *
 * PERSISTENCIA: a Vercel nao guarda arquivos entre execucoes e o sistema de arquivos
 * do projeto e somente leitura. Por isso o banco de demonstracao (prisma/demo.db, criado
 * e populado no build por `npm run vercel-build`) e copiado para a pasta temporaria na
 * primeira chamada de cada instancia. Consequencia: o que for cadastrado/alterado vale
 * so naquela instancia e volta ao estado do seed quando ela for reiniciada.
 * Para dados permanentes seria preciso um banco hospedado (Postgres, Turso...).
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const origem = path.join(__dirname, '..', 'prisma', 'demo.db');
const destino = path.join(os.tmpdir(), 'library-demo.db');

if (!fs.existsSync(destino)) fs.copyFileSync(origem, destino);

// Precisa vir ANTES de carregar o app: o PrismaClient le a URL ao ser criado.
process.env.DATABASE_URL = 'file:' + destino.replace(/\\/g, '/');

const { createApp } = require('../src/app');

module.exports = createApp();
