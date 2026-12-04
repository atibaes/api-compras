const bcrypt = require('bcryptjs');
const userRepository = require('../repositories/userRepository');
const productRepository = require('../repositories/productRepository');
const purchaseService = require('../services/purchaseService');
const { SALT_ROUNDS } = require('../services/authService');
const { createLogger } = require('../utils/logger');

const logger = createLogger('DATABASE');

const users = [
  { name: 'Ana Souza', email: 'ana@teste.com', password: 'senha123' },
  { name: 'Bruno Lima', email: 'bruno@teste.com', password: 'senha123' },
  { name: 'Carla Mendes', email: 'carla@teste.com', password: 'senha123' },
];

const products = [
  { name: 'Arroz 5kg', description: 'Arroz branco tipo 1', price: 27.9, stock: 50 },
  { name: 'Feijão 1kg', description: 'Feijão carioca', price: 8.49, stock: 80 },
  { name: 'Café 500g', description: 'Café torrado e moído', price: 18.75, stock: 40 },
  { name: 'Leite 1L', description: 'Leite integral UHT', price: 5.29, stock: 120 },
  { name: 'Azeite 500ml', description: 'Azeite de oliva extra virgem', price: 39.9, stock: 25 },
  { name: 'Sabão em pó 1kg', description: 'Sabão em pó para roupas', price: 14.99, stock: 30 },
  { name: 'Chocolate 90g', description: 'Chocolate ao leite', price: 6.5, stock: 3 },
];

// Compras de exemplo: [índice do usuário, itens]
const purchases = [
  [0, [{ productId: 1, quantity: 1 }, { productId: 2, quantity: 2 }, { productId: 4, quantity: 6 }]],
  [0, [{ productId: 3, quantity: 1 }]],
  [1, [{ productId: 5, quantity: 1 }, { productId: 6, quantity: 2 }]],
];

function seed() {
  logger.info('Iniciando carga de dados de teste');

  const createdUsers = users.map(({ name, email, password }) =>
    userRepository.create({ name, email, passwordHash: bcrypt.hashSync(password, SALT_ROUNDS) })
  );
  products.forEach((p) => productRepository.create(p));
  purchases.forEach(([userIndex, items]) => purchaseService.createPurchase(createdUsers[userIndex].id, { items }));

  logger.info('Carga de dados de teste concluída', {
    users: users.length,
    products: products.length,
    purchases: purchases.length,
  });
}

module.exports = { seed };
