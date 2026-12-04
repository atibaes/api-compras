const path = require('path');
const Ajv = require('ajv');
const addFormats = require('ajv-formats');
const { expect } = require('chai');
const swagger = require(path.join(__dirname, '..', '..', 'src', 'docs', 'swagger.json'));

/**
 * Valida o corpo de uma resposta contra o JSON Schema documentado no Swagger
 * para a operação (verbo + rota) e o status code informados.
 */

const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);
const cache = new Map();

function resolvePointer(ref) {
  return ref
    .replace(/^#\//, '')
    .split('/')
    .reduce((obj, key) => obj[key.replace(/~1/g, '/').replace(/~0/g, '~')], swagger);
}

// Resolve todos os $ref e remove "example" (palavra do OpenAPI, não do JSON Schema).
function deref(node) {
  if (Array.isArray(node)) return node.map(deref);
  if (node && typeof node === 'object') {
    if (node.$ref) return deref(resolvePointer(node.$ref));
    return Object.fromEntries(Object.entries(node).filter(([k]) => k !== 'example').map(([k, v]) => [k, deref(v)]));
  }
  return node;
}

/** Devolve o JSON Schema esperado para a resposta de uma operação. */
function getResponseSchema(method, route, status) {
  const operation = swagger.paths[route]?.[method.toLowerCase()];
  if (!operation) throw new Error(`Operação ${method.toUpperCase()} ${route} não existe no Swagger`);

  const response = operation.responses[String(status)];
  if (!response) throw new Error(`Status ${status} não documentado para ${method.toUpperCase()} ${route}`);

  const schema = deref(response).content?.['application/json']?.schema;
  if (!schema) throw new Error(`Status ${status} de ${method.toUpperCase()} ${route} não declara schema application/json`);
  return schema;
}

/** Asserção Chai: o corpo da resposta respeita o schema do Swagger. */
function expectBodyToMatchSchema(body, method, route, status) {
  const key = `${method.toUpperCase()} ${route} ${status}`;
  if (!cache.has(key)) cache.set(key, ajv.compile(getResponseSchema(method, route, status)));

  const validate = cache.get(key);
  const valid = validate(body);
  const errors = (validate.errors || []).map((e) => `${e.instancePath || '(raiz)'} ${e.message} ${JSON.stringify(e.params)}`);
  expect(valid, `Resposta não está em conformidade com o schema de ${key}:\n  - ${errors.join('\n  - ')}`).to.equal(true);
}

module.exports = { getResponseSchema, expectBodyToMatchSchema };
