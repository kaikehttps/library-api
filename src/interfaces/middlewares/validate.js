/**
 * Middleware de validacao com Zod, executado entre a rota e o controller.
 *
 * Recebe um schema por parte da requisicao ({ body, query }). Se os dados forem
 * validos, substitui o original pela versao ja tratada pelo Zod (campos extras
 * removidos, textos com trim, numeros da query convertidos). Se forem invalidos,
 * o ZodError segue para o errorHandler, que responde 400.
 *
 * Assim os Use Cases so recebem dados com o formato correto e podem se
 * concentrar nas regras de negocio.
 */
function validate(schemas) {
  return (req, res, next) => {
    try {
      for (const [parte, schema] of Object.entries(schemas)) {
        req[parte] = schema.parse(req[parte] ?? {});
      }
      next();
    } catch (err) {
      next(err);
    }
  };
}

module.exports = { validate };
