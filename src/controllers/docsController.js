const { Router } = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('../docs/swagger.json');

const router = Router();

// GET /docs - interface do Swagger UI
router.use('/docs', swaggerUi.serve);
router.get('/docs', swaggerUi.setup(swaggerDocument, { customSiteTitle: 'API de Compras - Docs' }));

// GET /docs.json - especificação OpenAPI em JSON
router.get('/docs.json', (req, res) => res.json(swaggerDocument));

module.exports = router;
