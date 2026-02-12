const { Sequelize, DataTypes } = require('sequelize');
const env = require('../config/environment');

const sequelize = new Sequelize(env.databaseUrl, {
  dialect: 'postgres',
  logging: env.nodeEnv === 'development' ? false : false,
  define: {
    underscored: true,
    timestamps: true,
  },
});

const models = {};

// Load all models
const modelFiles = [
  'Tenant', 'User', 'AuditLog', 'Category', 'Product', 'ProductBatch',
  'Customer', 'Supplier', 'Warehouse', 'WarehouseLocation',
  'InventoryStock', 'StockMovement',
  'SalesOrder', 'SalesOrderItem', 'PurchaseOrder', 'PurchaseOrderItem',
  'Invoice', 'InvoiceItem', 'Payment', 'CreditNote',
];

modelFiles.forEach((file) => {
  const model = require(`./${file}`)(sequelize, DataTypes);
  models[model.name] = model;
});

// Run associations
Object.keys(models).forEach((modelName) => {
  if (models[modelName].associate) {
    models[modelName].associate(models);
  }
});

models.sequelize = sequelize;
models.Sequelize = Sequelize;

module.exports = models;
