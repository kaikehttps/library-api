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
});

/** Corpo de PUT /livros/:id: os mesmos campos, todos opcionais, mas ao menos um. */
const updateBookSchema = exigirAoMenosUmCampo(createBookSchema.partial());

module.exports = { createBookSchema, updateBookSchema };
