const { db } = require('../database/inMemoryDb');
const { createLogger } = require('../utils/logger');

const logger = createLogger('SERVICE');
const startedAt = new Date();

function getHealth() {
  const database = {
    status: Array.isArray(db.users) && Array.isArray(db.products) && Array.isArray(db.purchases) ? 'UP' : 'DOWN',
    records: { users: db.users.length, products: db.products.length, purchases: db.purchases.length },
  };
  const status = database.status === 'UP' ? 'UP' : 'DOWN';
  const memory = process.memoryUsage();

  const health = {
    status,
    timestamp: new Date().toISOString(),
    startedAt: startedAt.toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    checks: {
      database,
      memory: { rssMB: +(memory.rss / 1024 / 1024).toFixed(1), heapUsedMB: +(memory.heapUsed / 1024 / 1024).toFixed(1) },
    },
  };

  if (status !== 'UP') logger.error('Health check reportou falha', { health });
  else logger.debug('Health check OK');
  return health;
}

module.exports = { getHealth };
