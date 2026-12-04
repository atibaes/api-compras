const { db, nextId } = require('../database/inMemoryDb');
const Product = require('../models/Product');
const { createLogger } = require('../utils/logger');

const logger = createLogger('REPOSITORY');

function findAll() {
  logger.debug('productRepository.findAll', { count: db.products.length });
  return db.products.map((p) => new Product(p));
}

function findById(id) {
  const row = db.products.find((p) => p.id === Number(id));
  logger.debug('productRepository.findById', { id, found: Boolean(row) });
  return row ? new Product(row) : null;
}

function create({ name, description, price, stock }) {
  const product = new Product({ id: nextId('products'), name, description, price, stock });
  db.products.push({ ...product });
  logger.info('Produto inserido no banco', { productId: product.id });
  return product;
}

function updateStock(id, stock) {
  const row = db.products.find((p) => p.id === Number(id));
  if (!row) return null;
  const previous = row.stock;
  row.stock = stock;
  logger.info('Estoque de produto atualizado', { productId: row.id, previous, current: stock });
  return new Product(row);
}

module.exports = { findAll, findById, create, updateStock };
