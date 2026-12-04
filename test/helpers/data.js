/** Gera um email único a cada execução, para cadastros que não podem repetir. */
function uniqueEmail(prefix = 'automacao', domain = 'teste.com') {
  return `${prefix}.${Date.now()}.${Math.floor(Math.random() * 1e4)}@${domain}`;
}

module.exports = { uniqueEmail };
