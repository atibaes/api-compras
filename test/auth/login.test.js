const { runContractCase } = require('../helpers/assertions');
const { testUser } = require('../helpers/env');
const fixtures = require('../fixtures/auth.json');

describe('Auth - POST /auth/login', () => {
  const route = '/auth/login';

  it('CT06 - 200: login válido segue o schema LoginResponse', async function () {
    const body = { email: testUser.email, password: testUser.password };
    await runContractCase(this, { route, status: 200, request: { method: 'POST', path: route, body } });
  });

  it('CT07 - 400: login sem senha segue o schema Error', async function () {
    const body = { ...fixtures.login.missingPassword, email: testUser.email };
    await runContractCase(this, { route, status: 400, request: { method: 'POST', path: route, body } });
  });

  it('CT08 - 401: senha incorreta segue o schema Error', async function () {
    const body = { email: testUser.email, password: fixtures.login.wrongPassword };
    await runContractCase(this, { route, status: 401, request: { method: 'POST', path: route, body } });
  });
});
