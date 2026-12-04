const { expect } = require('chai');
const addContext = require('mochawesome/addContext');
const { expectBodyToMatchSchema } = require('./schema');
const { send, describeRequest } = require('./api');

/**
 * Verificação padrão de cada caso de teste:
 *  1. status code esperado
 *  2. Content-Type JSON
 *  3. corpo em conformidade com o JSON Schema do Swagger
 * Também anexa a requisição e a resposta ao relatório Mochawesome.
 */
function expectResponseToMatchContract(testContext, res, { route, status, request }) {
  const { method } = request;
  addContext(testContext, { title: 'Requisição enviada', value: describeRequest(request) });
  addContext(testContext, { title: `Resposta recebida (status ${res.status})`, value: res.body });

  expect(res.status, `Status code de ${method} ${route}`).to.equal(status);
  expect(res.headers['content-type']).to.match(/application\/json/);
  expectBodyToMatchSchema(res.body, method, route, status);
}

/**
 * Executa um caso de teste completo: envia a requisição e aplica as verificações do contrato.
 * @param {Mocha.Context} testContext  o "this" do it()
 * @param {{ route: string, status: number, request: { method, path, headers?, body? } }} testCase
 */
async function runContractCase(testContext, testCase) {
  const res = await send(testCase.request);
  expectResponseToMatchContract(testContext, res, testCase);
  return res;
}

module.exports = { expectResponseToMatchContract, runContractCase };
