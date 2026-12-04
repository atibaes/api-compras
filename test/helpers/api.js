const supertest = require('supertest');
const { baseUrl } = require('./env');

// Cliente HTTP apontando para a API definida em BASE_URL (.env).
const api = supertest(baseUrl);

/**
 * Envia uma requisição descrita como objeto: { method, path, headers?, body? }.
 * Devolve a resposta do supertest.
 */
function send({ method, path, headers = {}, body }) {
  let req = api[method.toLowerCase()](path).set(headers);
  if (body !== undefined) req = req.send(body);
  return req;
}

/** Cópia da requisição para o relatório, com o token JWT mascarado. */
function describeRequest(request) {
  const headers = { ...(request.headers || {}) };
  if (headers.Authorization && headers.Authorization.length > 30) {
    headers.Authorization = `${headers.Authorization.slice(0, 20)}…(token JWT)`;
  }
  return { url: `${baseUrl}${request.path}`, ...request, headers };
}

module.exports = { api, send, describeRequest };
