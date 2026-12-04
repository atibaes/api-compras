const Purchase = require('../models/Purchase');
const productRepository = require('../repositories/productRepository');
const purchaseRepository = require('../repositories/purchaseRepository');
const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const logger = createLogger('SERVICE');

/**
 * Realiza uma compra: valida itens, confere estoque de TODOS os produtos antes de
 * alterar qualquer coisa, baixa o estoque e registra a compra.
 */
function createPurchase(userId, body) {
  logger.info('purchaseService.createPurchase iniciado', { userId });
  const requested = Purchase.validateAndNormalizeItems(body);

  const errors = [];
  const items = requested.map(({ productId, quantity }) => {
    const product = productRepository.findById(productId);
    if (!product) {
      errors.push({ productId, error: 'Produto não encontrado' });
      return null;
    }
    if (!product.hasStock(quantity)) {
      errors.push({ productId, error: 'Estoque insuficiente', requested: quantity, available: product.stock });
      return null;
    }
    return {
      productId,
      productName: product.name,
      unitPrice: product.price,
      quantity,
      subtotal: Math.round(product.price * quantity * 100) / 100,
      _remainingStock: product.stock - quantity,
    };
  });

  if (errors.length) {
    const notFound = errors.some((e) => e.error === 'Produto não encontrado');
    logger.warn('Compra recusada', { userId, errors });
    throw new AppError(notFound ? 'Um ou mais produtos não existem' : 'Estoque insuficiente', notFound ? 404 : 409, errors);
  }

  items.forEach((item) => {
    productRepository.updateStock(item.productId, item._remainingStock);
    delete item._remainingStock;
  });

  const purchase = purchaseRepository.create({ userId, items, total: Purchase.calculateTotal(items) });
  logger.info('Compra realizada com sucesso', { userId, purchaseId: purchase.id, total: purchase.total });
  return purchase;
}

function listPurchases(userId) {
  const purchases = purchaseRepository.findByUserId(userId);
  logger.info('Compras do usuário listadas', { userId, count: purchases.length });
  return purchases;
}

function getPurchase(userId, id) {
  const purchaseId = Number(id);
  if (!Number.isInteger(purchaseId) || purchaseId <= 0) {
    logger.warn('Id de compra inválido', { id });
    throw new AppError('Id de compra inválido', 400);
  }

  const purchase = purchaseRepository.findById(purchaseId);
  // Compras de outros usuários são tratadas como inexistentes para não revelar sua existência.
  if (!purchase || purchase.userId !== Number(userId)) {
    logger.warn('Compra não encontrada para o usuário', { userId, purchaseId });
    throw new AppError('Compra não encontrada', 404);
  }
  return purchase;
}

module.exports = { createPurchase, listPurchases, getPurchase };
