const { db, nextId } = require('../database/inMemoryDb');
const User = require('../models/User');
const { createLogger } = require('../utils/logger');

const logger = createLogger('REPOSITORY');

function findByEmail(email) {
  const normalized = String(email).trim().toLowerCase();
  const row = db.users.find((u) => u.email === normalized);
  logger.debug('userRepository.findByEmail', { email: normalized, found: Boolean(row) });
  return row ? new User(row) : null;
}

function findById(id) {
  const row = db.users.find((u) => u.id === Number(id));
  logger.debug('userRepository.findById', { id, found: Boolean(row) });
  return row ? new User(row) : null;
}

function create({ name, email, passwordHash }) {
  const user = new User({ id: nextId('users'), name: name.trim(), email: email.trim().toLowerCase(), passwordHash });
  db.users.push({ ...user });
  logger.info('Usuário inserido no banco', { userId: user.id });
  return user;
}

module.exports = { findByEmail, findById, create };
