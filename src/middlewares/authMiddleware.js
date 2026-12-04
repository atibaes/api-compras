const authService = require('../services/authService');
const userRepository = require('../repositories/userRepository');
const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const logger = createLogger('MIDDLEWARE');

/**
 * Exige um header "Authorization: Bearer <token>" válido.
 * Em caso de sucesso, popula req.user com o usuário autenticado.
 */
function authenticate(req, res, next) {
  const header = req.get('Authorization') || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    logger.warn('Requisição sem token Bearer', { path: req.originalUrl });
    throw new AppError('Token de autenticação não informado', 401);
  }

  const payload = authService.verifyToken(token);
  const user = userRepository.findById(payload.sub);
  if (!user) {
    logger.warn('Token válido para usuário inexistente', { sub: payload.sub });
    throw new AppError('Usuário do token não encontrado', 401);
  }

  req.user = user;
  logger.debug('Usuário autenticado', { userId: user.id });
  next();
}

module.exports = { authenticate };
