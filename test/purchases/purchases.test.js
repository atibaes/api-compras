const { runContractCase } = require('../helpers/assertions');
const { authHeader } = require('../helpers/auth');
const fixtures = require('../fixtures/purchases.json');

describe('Purchases - POST /purchases', () => {
  const route = '/purchases';
  let headers;

  before(async () => {
    headers = await authHeader();
  });

  it('CT13 - 201: compra válida segue o schema Purchase', async function () {
    await runContractCase(this, { route, status: 201, request: { method: 'POST', path: route, headers, body: fixtures.create.valid } });
  });

  it('CT14 - 400: lista de itens vazia segue o schema Error', async function () {
    await runContractCase(this, { route, status: 400, request: { method: 'POST', path: route, headers, body: fixtures.create.emptyItems } });
  });

  it('CT15 - 401: requisição sem token segue o schema Error', async function () {
    await runContractCase(this, { route, status: 401, request: { method: 'POST', path: route, body: fixtures.create.valid } });
  });

  it('CT16 - 404: produto inexistente segue o schema Error', async function () {
    await runContractCase(this, { route, status: 404, request: { method: 'POST', path: route, headers, body: fixtures.create.nonExistentProduct } });
  });

  it('CT17 - 409: estoque insuficiente segue o schema Error', async function () {
    await runContractCase(this, { route, status: 409, request: { method: 'POST', path: route, headers, body: fixtures.create.insufficientStock } });
  });
});

describe('Purchases - GET /purchases', () => {
  const route = '/purchases';

  it('CT18 - 200: lista de compras segue o schema Purchase[]', async function () {
    const headers = await authHeader();
    await runContractCase(this, { route, status: 200, request: { method: 'GET', path: route, headers } });
  });

  it('CT19 - 401: requisição sem token segue o schema Error', async function () {
    await runContractCase(this, { route, status: 401, request: { method: 'GET', path: route } });
  });
});

describe('Purchases - GET /purchases/{id}', () => {
  const route = '/purchases/{id}';
  let headers;

  before(async () => {
    headers = await authHeader();
  });

  it('CT20 - 200: compra do usuário segue o schema Purchase', async function () {
    await runContractCase(this, { route, status: 200, request: { method: 'GET', path: `/purchases/${fixtures.ownedPurchaseId}`, headers } });
  });

  it('CT21 - 400: id inválido segue o schema Error', async function () {
    await runContractCase(this, { route, status: 400, request: { method: 'GET', path: `/purchases/${fixtures.invalidId}`, headers } });
  });

  it('CT22 - 401: token inválido segue o schema Error', async function () {
    const invalidHeaders = { Authorization: `Bearer ${fixtures.invalidToken}` };
    await runContractCase(this, { route, status: 401, request: { method: 'GET', path: `/purchases/${fixtures.ownedPurchaseId}`, headers: invalidHeaders } });
  });

  it('CT23 - 404: compra inexistente segue o schema Error', async function () {
    await runContractCase(this, { route, status: 404, request: { method: 'GET', path: `/purchases/${fixtures.nonExistentId}`, headers } });
  });
});
