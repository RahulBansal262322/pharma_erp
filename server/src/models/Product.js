module.exports = (sequelize, DataTypes) => {
  const Product = sequelize.define('Product', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    tenant_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'tenants', key: 'id' },
    },
    sku: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    generic_name: {
      type: DataTypes.STRING(255),
    },
    manufacturer: {
      type: DataTypes.STRING(255),
    },
    category_id: {
      type: DataTypes.UUID,
      references: { model: 'categories', key: 'id' },
    },
    description: {
      type: DataTypes.TEXT,
    },
    unit_of_measure: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'unit',
    },
    purchase_price: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0,
    },
    selling_price: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0,
    },
    tax_rate: {
      type: DataTypes.DECIMAL(5, 2),
      defaultValue: 0,
    },
    reorder_level: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  }, {
    tableName: 'products',
    underscored: true,
    timestamps: true,
    indexes: [
      { unique: true, fields: ['tenant_id', 'sku'] },
    ],
  });

  Product.associate = (models) => {
    Product.belongsTo(models.Tenant, { foreignKey: 'tenant_id' });
    Product.belongsTo(models.Category, { foreignKey: 'category_id' });
    Product.hasMany(models.ProductBatch, { foreignKey: 'product_id' });
    Product.hasMany(models.InventoryStock, { foreignKey: 'product_id' });
  };

  return Product;
};
