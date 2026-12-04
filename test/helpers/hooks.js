const { api } = require('./api');
const { baseUrl } = require('./env');

// Root hook do Mocha: antes de qualquer teste, confirma que a API está no ar.
exports.mochaHooks = {
  async beforeAll() {
    try {
      await api.get('/health').timeout(5000);
    } catch (err) {
      throw new Error(`API indisponível em ${baseUrl}. Suba a API com "npm start" antes de rodar os testes. (${err.code || err.message || err})`);
    }
  },
};
