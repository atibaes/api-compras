const { Router } = require('express');
const productService = require('../services/productService');
const { createLogger } = require('../utils/logger');

const logger = createLogger('CONTROLLER');
const router = Router();

// GET /products - lista todos os produtos
router.get('/products', (req, res) => {
  logger.info('productController.list');
  res.status(200).json(productService.listProducts());
});

// GET /products/:id - detalhe de um produto
router.get('/products/:id', (req, res) => {
  logger.info('productController.getById', { id: req.params.id });
  res.status(200).json(productService.getProduct(req.params.id));
});

module.exports = router;
