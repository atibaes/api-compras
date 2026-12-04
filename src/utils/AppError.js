/**
 * Erro de negócio com status HTTP associado.
 * Lançado pelas camadas Service/Model e convertido em resposta pelo errorHandler.
 */
class AppError extends Error {
  constructor(message, statusCode = 400, details) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.details = details;
  }
}

module.exports = AppError;
