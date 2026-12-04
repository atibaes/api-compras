const path = require('path');

// Carrega o .env da raiz do projeto e expõe as variáveis usadas pelos testes.
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });

function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Variável de ambiente ${name} não definida. Confira o arquivo .env na raiz do projeto.`);
  return value;
}

module.exports = {
  baseUrl: required('BASE_URL'),
  testUser: {
    email: required('TEST_USER_EMAIL'),
    password: required('TEST_USER_PASSWORD'),
  },
};
