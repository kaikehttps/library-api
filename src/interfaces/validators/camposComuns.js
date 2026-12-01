const { z } = require('zod');

/**
 * Blocos reutilizados pelos schemas, com mensagens em portugues.
 * Ficam aqui para que "campo obrigatorio" tenha o mesmo texto em toda a API.
 */

function textoObrigatorio(campo) {
  return z
    .string({
      required_error: `O campo ${campo} e obrigatorio.`,
      invalid_type_error: `O campo ${campo} deve ser um texto.`,
    })
    .trim()
    .min(1, `O campo ${campo} nao pode ser vazio.`);
}

function inteiroPositivo(campo) {
  return z
    .number({
      required_error: `O campo ${campo} e obrigatorio.`,
      invalid_type_error: `O campo ${campo} deve ser um numero.`,
    })
    .int(`O campo ${campo} deve ser um numero inteiro.`)
    .positive(`O campo ${campo} deve ser maior que zero.`);
}

/**
 * Inteiro positivo vindo da query string ("12"), que sempre chega como texto.
 * Converte para numero antes de validar.
 */
function inteiroPositivoDaQuery(campo) {
  return z.coerce
    .number({ invalid_type_error: `O campo ${campo} deve ser um numero.` })
    .int(`O campo ${campo} deve ser um numero inteiro positivo.`)
    .positive(`O campo ${campo} deve ser um numero inteiro positivo.`);
}

/** Usado nos PUTs: todos os campos sao opcionais, mas o corpo nao pode vir vazio. */
function exigirAoMenosUmCampo(schema) {
  return schema.refine((dados) => Object.values(dados).some((valor) => valor !== undefined), {
    message: 'Informe ao menos um campo para atualizar.',
  });
}

module.exports = {
  textoObrigatorio,
  inteiroPositivo,
  inteiroPositivoDaQuery,
  exigirAoMenosUmCampo,
};
