module.exports = (sequelize, DataTypes) => {
  const StockMovement = sequelize.define('StockMovement', {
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
    product_batch_id: {
      type: DataTypes.UUID,
      references: { model: 'product_batches', key: 'id' },
    },
    warehouse_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'warehouses', key: 'id' },
    },
    location_id: {
      type: DataTypes.UUID,
      references: { model: 'warehouse_locations', key: 'id' },
    },
    movement_type: {
      type: DataTypes.ENUM(
        'purchase_receipt', 'sales_dispatch', 'adjustment_in', 'adjustment_out',
        'transfer_in', 'transfer_out', 'return_in', 'return_out'
      ),
      allowNull: false,
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    reference_type: {
      type: DataTypes.STRING(50),
    },
    reference_id: {
      type: DataTypes.UUID,
    },
    notes: {
      type: DataTypes.TEXT,
    },
    performed_by: {
      type: DataTypes.UUID,
      references: { model: 'users', key: 'id' },
    },
  }, {
    tableName: 'stock_movements',
    underscored: true,
    timestamps: true,
    updatedAt: false,
  });

  StockMovement.associate = (models) => {
    StockMovement.belongsTo(models.Tenant, { foreignKey: 'tenant_id' });
    StockMovement.belongsTo(models.Product, { foreignKey: 'product_id' });
    StockMovement.belongsTo(models.ProductBatch, { foreignKey: 'product_batch_id' });
    StockMovement.belongsTo(models.Warehouse, { foreignKey: 'warehouse_id' });
    StockMovement.belongsTo(models.WarehouseLocation, { foreignKey: 'location_id' });
    StockMovement.belongsTo(models.User, { foreignKey: 'performed_by' });
  };

  return StockMovement;
};
