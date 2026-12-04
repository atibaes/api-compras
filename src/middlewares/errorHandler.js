const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const logger = createLogger('MIDDLEWARE');

/** Responde 404 para rotas não registradas. */
function notFound(req, res, next) {
  next(new AppError(`Rota ${req.method} ${req.originalUrl} não encontrada`, 404));
}

/**
 * Converte qualquer erro em resposta JSON padronizada:
 * { error: { message, details?, requestId } }
 * Erros inesperados (não-AppError) são logados com stack e respondidos como 500.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err.type === 'entity.parse.failed') {
    err = new AppError('JSON inválido no corpo da requisição', 400);
  }

  const isAppError = err instanceof AppError;
  const statusCode = isAppError ? err.statusCode : 500;

  if (isAppError) {
    logger.warn(`Erro tratado: ${err.message}`, { statusCode, details: err.details });
  } else {
    logger.error('Erro inesperado', { error: err, method: req.method, path: req.originalUrl });
  }

  res.status(statusCode).json({
    error: {
      message: isAppError ? err.message : 'Erro interno do servidor',
      ...(err.details && { details: err.details }),
      requestId: req.id,
    },
  });
}

module.exports = { notFound, errorHandler };
