const { Router } = require('express');
const healthService = require('../services/healthService');

const router = Router();

// GET /health - indica se a API está de pé e saudável
router.get('/health', (req, res) => {
  const health = healthService.getHealth();
  res.status(health.status === 'UP' ? 200 : 503).json(health);
});

module.exports = router;
