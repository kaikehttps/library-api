const { z } = require('zod');
const { textoObrigatorio, inteiroPositivo, exigirAoMenosUmCampo } = require('./camposComuns');

/**
 * Corpo de POST /livros.
 *
 * `quantidadeDisponivel` nao faz parte do schema de proposito: campos fora do
 * schema sao descartados pelo Zod, entao o cliente nao consegue definir o estoque
 * livre na mao (quem calcula e a entidade Book).
 */
const createBookSchema = z.object({
  titulo: textoObrigatorio('titulo'),
  autor: textoObrigatorio('autor'),
  isbn: textoObrigatorio('isbn'),
  categoria: textoObrigatorio('categoria'),
  quantidadeTotal: inteiroPositivo('quantidadeTotal'),
  // Opcional: texto exibido na contracapa do livro.
  sinopse: z
    .string({ invalid_type_error: 'O campo sinopse deve ser um texto.' })
    .trim()
    .max(600, 'O campo sinopse deve ter no maximo 600 caracteres.')
    .optional(),
});

/** Corpo de PUT /livros/:id: os mesmos campos, todos opcionais, mas ao menos um. */
const updateBookSchema = exigirAoMenosUmCampo(createBookSchema.partial());

module.exports = { createBookSchema, updateBookSchema };
