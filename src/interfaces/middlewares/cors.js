/**
 * CORS liberado para qualquer origem.
 *
 * O front-end e servido pelo proprio Express (mesma origem), entao em uso normal
 * isto nao e necessario. Existe para quem abre frontend/index.html direto do disco
 * ou por outro servidor de desenvolvimento (outra porta), que faria o navegador
 * bloquear as chamadas a API. A API nao usa cookies nem autenticacao, entao
 * liberar a origem nao expoe nada alem do que ja esta publico na rede local.
 */
function cors(req, res, next) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Preflight: o navegador pergunta antes de enviar PUT/PATCH/DELETE ou JSON.
  if (req.method === 'OPTIONS') return res.status(204).end();
  next();
}

module.exports = { cors };
