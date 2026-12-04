class Product {
  constructor({ id, name, description, price, stock }) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.price = price;
    this.stock = stock;
  }

  hasStock(quantity) {
    return this.stock >= quantity;
  }
}

module.exports = Product;
