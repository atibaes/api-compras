const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const logger = createLogger('MODEL');

class Purchase {
  constructor({ id, userId, items, total, status = 'CONCLUIDA', createdAt = new Date().toISOString() }) {
    this.id = id;
    this.userId = userId;
    this.items = items; // [{ productId, productName, unitPrice, quantity, subtotal }]
    this.total = total;
    this.status = status;
    this.createdAt = createdAt;
  }

  /**
   * Valida o corpo de uma nova compra: { items: [{ productId, quantity }] }.
   * Itens com o mesmo productId são somados.
   * @returns {{ productId: number, quantity: number }[]} itens normalizados
   */
  static validateAndNormalizeItems(body = {}) {
    const { items } = body;
    if (!Array.isArray(items) || items.length === 0) {
      logger.warn('Validação de compra falhou: lista de itens vazia ou ausente');
      throw new AppError('items deve ser uma lista com ao menos um produto', 400);
    }

    const errors = [];
    const merged = new Map();
    items.forEach((item, index) => {
      const productId = Number(item?.productId);
      const quantity = Number(item?.quantity);
      if (!Number.isInteger(productId) || productId <= 0) errors.push(`items[${index}].productId deve ser um inteiro positivo`);
      if (!Number.isInteger(quantity) || quantity <= 0) errors.push(`items[${index}].quantity deve ser um inteiro positivo`);
      if (!errors.length) merged.set(productId, (merged.get(productId) || 0) + quantity);
    });

    if (errors.length) {
      logger.warn('Validação de itens da compra falhou', { errors });
      throw new AppError('Itens da compra inválidos', 400, errors);
    }

    return [...merged].map(([productId, quantity]) => ({ productId, quantity }));
  }

  static calculateTotal(items) {
    return Math.round(items.reduce((sum, i) => sum + i.subtotal, 0) * 100) / 100;
  }
}

module.exports = Purchase;
