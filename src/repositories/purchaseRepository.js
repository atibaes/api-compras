const { db, nextId } = require('../database/inMemoryDb');
const Purchase = require('../models/Purchase');
const { createLogger } = require('../utils/logger');

const logger = createLogger('REPOSITORY');

const clone = (row) => new Purchase({ ...row, items: row.items.map((i) => ({ ...i })) });

function findByUserId(userId) {
  const rows = db.purchases.filter((p) => p.userId === Number(userId));
  logger.debug('purchaseRepository.findByUserId', { userId, count: rows.length });
  return rows.map(clone);
}

function findById(id) {
  const row = db.purchases.find((p) => p.id === Number(id));
  logger.debug('purchaseRepository.findById', { id, found: Boolean(row) });
  return row ? clone(row) : null;
}

function create({ userId, items, total, createdAt }) {
  const purchase = new Purchase({ id: nextId('purchases'), userId, items, total, createdAt });
  db.purchases.push({ ...purchase, items: items.map((i) => ({ ...i })) });
  logger.info('Compra inserida no banco', { purchaseId: purchase.id, userId, total });
  return purchase;
}

module.exports = { findByUserId, findById, create };
