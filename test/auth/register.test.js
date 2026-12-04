const { runContractCase } = require('../helpers/assertions');
const { uniqueEmail } = require('../helpers/data');
const { testUser } = require('../helpers/env');
const fixtures = require('../fixtures/auth.json');

describe('Auth - POST /auth/register', () => {
  const route = '/auth/register';
  const { valid, invalid, duplicated } = fixtures.register;

  it('CT03 - 201: cadastro válido segue o schema User', async function () {
    const body = { name: valid.name, email: uniqueEmail(valid.emailPrefix, valid.emailDomain), password: valid.password };
    await runContractCase(this, { route, status: 201, request: { method: 'POST', path: route, body } });
  });

  it('CT04 - 400: dados inválidos seguem o schema Error', async function () {
    await runContractCase(this, { route, status: 400, request: { method: 'POST', path: route, body: invalid } });
  });

  it('CT05 - 409: email já cadastrado segue o schema Error', async function () {
    const body = { ...duplicated, email: testUser.email };
    await runContractCase(this, { route, status: 409, request: { method: 'POST', path: route, body } });
  });
});
