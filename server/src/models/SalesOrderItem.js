module.exports = (sequelize, DataTypes) => {
  const SalesOrderItem = sequelize.define('SalesOrderItem', {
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
    sales_order_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'sales_orders', key: 'id' },
    },
    product_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'products', key: 'id' },
    },
    product_batch_id: {
      type: DataTypes.UUID,
      references: { model: 'product_batches', key: 'id' },
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    unit_price: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },
    discount_percent: {
      type: DataTypes.DECIMAL(5, 2),
      defaultValue: 0,
    },
    tax_rate: {
      type: DataTypes.DECIMAL(5, 2),
      defaultValue: 0,
    },
    line_total: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },
  }, {
    tableName: 'sales_order_items',
    underscored: true,
    timestamps: true,
  });

  SalesOrderItem.associate = (models) => {
    SalesOrderItem.belongsTo(models.Tenant, { foreignKey: 'tenant_id' });
    SalesOrderItem.belongsTo(models.SalesOrder, { foreignKey: 'sales_order_id' });
    SalesOrderItem.belongsTo(models.Product, { foreignKey: 'product_id' });
    SalesOrderItem.belongsTo(models.ProductBatch, { foreignKey: 'product_batch_id' });
  };

  return SalesOrderItem;
};
