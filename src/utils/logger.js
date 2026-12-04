const fs = require('fs');
const path = require('path');
const { AsyncLocalStorage } = require('async_hooks');
const config = require('../config');

/**
 * Logger com separação por camada (SERVER, CONTROLLER, MIDDLEWARE, SERVICE, MODEL, REPOSITORY, DATABASE).
 * Cada evento é escrito no console e em arquivos JSON Lines:
 *   logs/app.log          -> todos os eventos
 *   logs/<camada>.log     -> eventos de uma camada específica
 *   logs/error.log        -> apenas erros
 * O requestId da requisição atual é anexado automaticamente via AsyncLocalStorage.
 */

const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 };
const minLevel = LEVELS[config.log.level] ?? LEVELS.debug;
const requestContext = new AsyncLocalStorage();

fs.mkdirSync(config.log.dir, { recursive: true });

function append(file, line) {
  fs.appendFile(path.join(config.log.dir, file), line + '\n', (err) => {
    if (err) console.error('[LOGGER] Falha ao gravar log:', err.message);
  });
}

function serializeError(err) {
  if (!(err instanceof Error)) return err;
  return { name: err.name, message: err.message, stack: err.stack, ...(err.statusCode && { statusCode: err.statusCode }) };
}

function write(level, layer, message, meta = {}) {
  if (LEVELS[level] < minLevel) return;

  const store = requestContext.getStore();
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    layer,
    requestId: store?.requestId,
    message,
    ...Object.fromEntries(Object.entries(meta).map(([k, v]) => [k, serializeError(v)])),
  };

  const line = JSON.stringify(entry);
  const consoleLine = `${entry.timestamp} ${level.toUpperCase().padEnd(5)} [${layer}]${entry.requestId ? ` (${entry.requestId})` : ''} ${message}`;
  (level === 'error' ? console.error : level === 'warn' ? console.warn : console.log)(consoleLine);

  append('app.log', line);
  append(`${layer.toLowerCase()}.log`, line);
  if (level === 'error') append('error.log', line);
}

function createLogger(layer) {
  return {
    debug: (msg, meta) => write('debug', layer, msg, meta),
    info: (msg, meta) => write('info', layer, msg, meta),
    warn: (msg, meta) => write('warn', layer, msg, meta),
    error: (msg, meta) => write('error', layer, msg, meta),
  };
}

module.exports = { createLogger, requestContext };
