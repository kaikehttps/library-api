/** Responde 404 para qualquer rota que nao foi registrada. */
function notFound(req, res) {
  res.status(404).json({ erro: `Rota ${req.method} ${req.originalUrl} nao encontrada.` });
}

module.exports = { notFound };
