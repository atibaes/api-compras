const { runContractCase } = require('../helpers/assertions');

describe('Health - GET /health', () => {
  const route = '/health';

  it('CT01 - 200: resposta segue o schema Health', async function () {
    await runContractCase(this, { route, status: 200, request: { method: 'GET', path: '/health' } });
  });

  // O 503 só ocorre se o banco em memória estiver indisponível: não há como provocar via requisição.
  it.skip('CT02 - 503: resposta segue o schema Health (não provocável via requisição)');
});
