const { randomUUID } = require('crypto');
const { createLogger, requestContext } = require('../utils/logger');

const logger = createLogger('MIDDLEWARE');

/**
 * Atribui um requestId a cada requisição (ou reaproveita o header X-Request-Id),
 * devolve-o no header de resposta e registra início/fim com status e duração.
 * Todos os logs gerados durante a requisição carregam o mesmo requestId.
 */
function requestLogger(req, res, next) {
  const requestId = req.get('X-Request-Id') || randomUUID();
  req.id = requestId;
  res.set('X-Request-Id', requestId);
  const start = process.hrtime.bigint();

  requestContext.run({ requestId }, () => {
    logger.info(`--> ${req.method} ${req.originalUrl}`, { ip: req.ip });

    res.on('finish', () => {
      const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
      const level = res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info';
      requestContext.run({ requestId }, () =>
        logger[level](`<-- ${req.method} ${req.originalUrl} ${res.statusCode} ${durationMs.toFixed(1)}ms`, {
          statusCode: res.statusCode,
          durationMs: +durationMs.toFixed(1),
          userId: req.user?.id,
        })
      );
    });

    next();
  });
}

module.exports = requestLogger;
