module.exports = (sequelize, DataTypes) => {
  const ProductBatch = sequelize.define('ProductBatch', {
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
    product_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'products', key: 'id' },
    },
    batch_number: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    lot_number: {
      type: DataTypes.STRING(100),
    },
    manufacturing_date: {
      type: DataTypes.DATEONLY,
    },
    expiry_date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    quantity_received: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    quantity_available: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    purchase_price_at_receipt: {
      type: DataTypes.DECIMAL(12, 2),
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  }, {
    tableName: 'product_batches',
    underscored: true,
    timestamps: true,
    indexes: [
      { unique: true, fields: ['tenant_id', 'product_id', 'batch_number'] },
      { fields: ['tenant_id', 'expiry_date'] },
    ],
  });

  ProductBatch.associate = (models) => {
    ProductBatch.belongsTo(models.Tenant, { foreignKey: 'tenant_id' });
    ProductBatch.belongsTo(models.Product, { foreignKey: 'product_id' });
    ProductBatch.hasMany(models.InventoryStock, { foreignKey: 'product_batch_id' });
  };

  return ProductBatch;
};
