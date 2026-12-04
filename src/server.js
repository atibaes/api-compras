const express = require('express');
const config = require('./config');
const { seed } = require('./database/seed');
const requestLogger = require('./middlewares/requestLogger');
const { notFound, errorHandler } = require('./middlewares/errorHandler');
const healthController = require('./controllers/healthController');
const docsController = require('./controllers/docsController');
const authController = require('./controllers/authController');
const productController = require('./controllers/productController');
const purchaseController = require('./controllers/purchaseController');
const { createLogger } = require('./utils/logger');

const logger = createLogger('SERVER');

function createApp() {
  const app = express();
  app.disable('x-powered-by');

  app.use(requestLogger);
  app.use(express.json());

  // Cada controller registra suas próprias rotas e verbos.
  app.use(healthController);
  app.use(docsController);
  app.use(authController);
  app.use(productController);
  app.use(purchaseController);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}

function start() {
  seed();
  const app = createApp();
  const server = app.listen(config.port, () => {
    logger.info(`API de Compras rodando em http://localhost:${config.port}`);
    logger.info(`Swagger disponível em http://localhost:${config.port}/docs`);
  });

  server.on('error', (err) => {
    logger.error('Falha ao iniciar o servidor', { error: err });
    process.exit(1);
  });

  const shutdown = (signal) => {
    logger.info(`Sinal ${signal} recebido, encerrando servidor`);
    server.close(() => process.exit(0));
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

process.on('unhandledRejection', (reason) => logger.error('Promise rejeitada sem tratamento', { error: reason }));
process.on('uncaughtException', (err) => {
  logger.error('Exceção não capturada', { error: err });
  process.exit(1);
});

if (require.main === module) start();

module.exports = { createApp, start };
