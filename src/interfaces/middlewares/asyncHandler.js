/**
 * O Express 4 nao captura erros lancados dentro de funcoes async: a promise
 * rejeitada e ignorada e a requisicao fica pendurada. Este wrapper repassa
 * o erro para `next`, que o entrega ao errorHandler.
 */
function asyncHandler(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

module.exports = { asyncHandler };
