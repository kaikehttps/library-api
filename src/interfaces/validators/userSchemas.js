const { z } = require('zod');
const { TIPOS_USUARIO_VALIDOS } = require('../../domain/entities/User');
const { textoObrigatorio, exigirAoMenosUmCampo } = require('./camposComuns');

/**
 * Corpo de POST /usuarios.
 *
 * O enum de `tipo` vem do dominio (TIPOS_USUARIO_VALIDOS): como o SQLite nao tem
 * enum, a entidade e a fonte da verdade e o Zod apenas a reaproveita.
 */
const createUserSchema = z.object({
  nome: textoObrigatorio('nome'),
  matricula: textoObrigatorio('matricula'),
  email: textoObrigatorio('email').email('O campo email deve ser um e-mail valido.'),
  tipo: z.enum(TIPOS_USUARIO_VALIDOS, {
    errorMap: () => ({ message: `O campo tipo deve ser: ${TIPOS_USUARIO_VALIDOS.join(', ')}.` }),
  }),
});

/** Corpo de PUT /usuarios/:id: os mesmos campos, todos opcionais, mas ao menos um. */
const updateUserSchema = exigirAoMenosUmCampo(createUserSchema.partial());

module.exports = { createUserSchema, updateUserSchema };
