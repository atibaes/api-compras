const { createLogger } = require('../utils/logger');

const logger = createLogger('DATABASE');

/**
 * Banco de dados em memória. Os dados vivem apenas enquanto o processo estiver rodando
 * e são recriados pelo seed a cada inicialização.
 */
const db = {
  users: [],
  products: [],
  purchases: [],
  sequences: { users: 0, products: 0, purchases: 0 },
};

function nextId(table) {
  db.sequences[table] += 1;
  return db.sequences[table];
}

function reset() {
  db.users.length = 0;
  db.products.length = 0;
  db.purchases.length = 0;
  db.sequences = { users: 0, products: 0, purchases: 0 };
  logger.info('Banco de dados em memória reiniciado');
}

module.exports = { db, nextId, reset };
