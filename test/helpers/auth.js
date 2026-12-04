const { api } = require('./api');
const { testUser } = require('./env');

const tokenCache = new Map();

/** Faz login e devolve a resposta completa. */
async function login(email, password) {
  return api.post('/auth/login').send({ email, password });
}

/**
 * Devolve um token JWT válido. Usa o usuário de teste do .env por padrão
 * e reaproveita o token já obtido para evitar logins repetidos.
 */
async function getToken(email = testUser.email, password = testUser.password) {
  if (tokenCache.has(email)) return tokenCache.get(email);

  const res = await login(email, password);
  if (res.status !== 200 || !res.body.token) {
    throw new Error(`Falha ao obter token para ${email}: status ${res.status} - ${JSON.stringify(res.body)}`);
  }
  tokenCache.set(email, res.body.token);
  return res.body.token;
}

/** Monta o header Authorization com o token do usuário de teste. */
async function authHeader(email, password) {
  return { Authorization: `Bearer ${await getToken(email, password)}` };
}

module.exports = { login, getToken, authHeader };
