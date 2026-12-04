const { Router } = require('express');
const purchaseService = require('../services/purchaseService');
const { authenticate } = require('../middlewares/authMiddleware');
const { createLogger } = require('../utils/logger');

const logger = createLogger('CONTROLLER');
const router = Router();

// POST /purchases - realiza uma compra para o usuário autenticado
router.post('/purchases', authenticate, (req, res) => {
  logger.info('purchaseController.create', { userId: req.user.id });
  const purchase = purchaseService.createPurchase(req.user.id, req.body);
  res.status(201).location(`/purchases/${purchase.id}`).json(purchase);
});

// GET /purchases - lista as compras do usuário autenticado
router.get('/purchases', authenticate, (req, res) => {
  logger.info('purchaseController.list', { userId: req.user.id });
  res.status(200).json(purchaseService.listPurchases(req.user.id));
});

// GET /purchases/:id - detalhe de uma compra do usuário autenticado
router.get('/purchases/:id', authenticate, (req, res) => {
  logger.info('purchaseController.getById', { userId: req.user.id, id: req.params.id });
  res.status(200).json(purchaseService.getPurchase(req.user.id, req.params.id));
});

module.exports = router;
