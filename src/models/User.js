const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const logger = createLogger('MODEL');
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

class User {
  constructor({ id, name, email, passwordHash, createdAt = new Date().toISOString() }) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.passwordHash = passwordHash;
    this.createdAt = createdAt;
  }

  /** Valida os dados de cadastro recebidos do cliente. */
  static validateRegistration({ name, email, password } = {}) {
    const errors = [];
    if (typeof name !== 'string' || name.trim().length < 2) errors.push('name deve ter ao menos 2 caracteres');
    if (typeof email !== 'string' || !EMAIL_REGEX.test(email)) errors.push('email inválido');
    if (typeof password !== 'string' || password.length < 6) errors.push('password deve ter ao menos 6 caracteres');

    if (errors.length) {
      logger.warn('Validação de cadastro de usuário falhou', { errors });
      throw new AppError('Dados de cadastro inválidos', 400, errors);
    }
  }

  /** Valida os dados de login recebidos do cliente. */
  static validateLogin({ email, password } = {}) {
    if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
      logger.warn('Validação de login falhou: email/password ausentes');
      throw new AppError('email e password são obrigatórios', 400);
    }
  }

  /** Representação pública (nunca expõe o hash da senha). */
  toJSON() {
    return { id: this.id, name: this.name, email: this.email, createdAt: this.createdAt };
  }
}

module.exports = User;
