const { Router } = require('express');
const authService = require('../services/authService');
const { createLogger } = require('../utils/logger');

const logger = createLogger('CONTROLLER');
const router = Router();

// POST /auth/register - cadastro de usuário
router.post('/auth/register', async (req, res) => {
  logger.info('authController.register', { email: req.body?.email });
  const user = await authService.register(req.body);
  res.status(201).json(user);
});

// POST /auth/login - login de usuário (retorna token JWT)
router.post('/auth/login', async (req, res) => {
  logger.info('authController.login', { email: req.body?.email });
  const result = await authService.login(req.body);
  res.status(200).json(result);
});

module.exports = router;
