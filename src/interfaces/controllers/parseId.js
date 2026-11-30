const { AppError } = require('../../utils/errors/AppError');

/**
 * Converte um id vindo da URL ou da query string ("12") para numero.
 * Rejeita com 400 qualquer valor que nao seja inteiro positivo.
 */
function parseId(valor, nomeCampo = 'id') {
  const id = Number(valor);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(`O campo ${nomeCampo} deve ser um numero inteiro positivo.`, 400);
  }
  return id;
}

module.exports = { parseId };
