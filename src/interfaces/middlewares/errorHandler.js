const { ZodError } = require('zod');
const { AppError } = require('../../utils/errors/AppError');

/**
 * Tratamento global de erros. Ultimo middleware registrado no app.
 *
 * - AppError: erro previsivel (regra de negocio, 404, conflito) -> usa o statusCode dele.
 * - ZodError: dados de entrada invalidos -> 400, listando cada campo com problema.
 * - JSON malformado no corpo da requisicao -> 400.
 * - Qualquer outro erro: inesperado -> 500, sem expor detalhes internos ao cliente.
 *
 * O Express so reconhece um middleware de erro pela assinatura com 4 parametros,
 * por isso `_next` precisa existir mesmo sem ser usado.
 */
function errorHandler(err, req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ erro: err.message });
  }

  if (err instanceof ZodError) {
    return res.status(400).json({
      erro: 'Dados de entrada invalidos.',
      detalhes: err.issues.map((issue) => ({
        campo: issue.path.join('.') || null,
        mensagem: issue.message,
      })),
    });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'Corpo da requisicao nao e um JSON valido.' });
  }

  console.error(err);
  return res.status(500).json({ erro: 'Erro interno do servidor.' });
}

module.exports = { errorHandler };
