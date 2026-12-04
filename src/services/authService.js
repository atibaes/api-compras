const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');
const User = require('../models/User');
const userRepository = require('../repositories/userRepository');
const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const logger = createLogger('SERVICE');
const SALT_ROUNDS = 10;

function generateToken(user) {
  return jwt.sign({ sub: String(user.id), email: user.email, name: user.name }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  });
}

async function register({ name, email, password } = {}) {
  logger.info('authService.register iniciado', { email });
  User.validateRegistration({ name, email, password });

  if (userRepository.findByEmail(email)) {
    logger.warn('Cadastro recusado: email já cadastrado', { email });
    throw new AppError('Email já cadastrado', 409);
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = userRepository.create({ name, email, passwordHash });
  logger.info('Usuário cadastrado com sucesso', { userId: user.id });
  return user;
}

async function login({ email, password } = {}) {
  logger.info('authService.login iniciado', { email });
  User.validateLogin({ email, password });

  const user = userRepository.findByEmail(email);
  const valid = user && (await bcrypt.compare(password, user.passwordHash));
  if (!valid) {
    logger.warn('Login recusado: credenciais inválidas', { email });
    throw new AppError('Credenciais inválidas', 401);
  }

  const token = generateToken(user);
  logger.info('Login realizado com sucesso', { userId: user.id });
  return { token, tokenType: 'Bearer', expiresIn: config.jwt.expiresIn, user };
}

function verifyToken(token) {
  try {
    return jwt.verify(token, config.jwt.secret);
  } catch (err) {
    logger.warn('Token JWT rejeitado', { reason: err.message });
    throw new AppError(err.name === 'TokenExpiredError' ? 'Token expirado' : 'Token inválido', 401);
  }
}

module.exports = { register, login, verifyToken, SALT_ROUNDS };
