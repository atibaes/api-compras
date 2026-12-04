const path = require('path');

// Carrega as variáveis do arquivo .env da raiz do projeto (se existir).
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });

module.exports = {
  port: Number(process.env.PORT) || 3000,
  jwt: {
    secret: process.env.JWT_SECRET || 'troque-este-segredo-em-producao',
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
  },
  log: {
    level: process.env.LOG_LEVEL || 'debug',
    dir: process.env.LOG_DIR || path.join(__dirname, '..', '..', 'logs'),
  },
};
