const { runContractCase } = require('../helpers/assertions');
const fixtures = require('../fixtures/products.json');

describe('Products - GET /products', () => {
  it('CT09 - 200: lista de produtos segue o schema Product[]', async function () {
    await runContractCase(this, { route: '/products', status: 200, request: { method: 'GET', path: '/products' } });
  });
});

describe('Products - GET /products/{id}', () => {
  const route = '/products/{id}';

  it('CT10 - 200: produto existente segue o schema Product', async function () {
    await runContractCase(this, { route, status: 200, request: { method: 'GET', path: `/products/${fixtures.existingId}` } });
  });

  it('CT11 - 400: id inválido segue o schema Error', async function () {
    await runContractCase(this, { route, status: 400, request: { method: 'GET', path: `/products/${fixtures.invalidId}` } });
  });

  it('CT12 - 404: produto inexistente segue o schema Error', async function () {
    await runContractCase(this, { route, status: 404, request: { method: 'GET', path: `/products/${fixtures.nonExistentId}` } });
  });
});
