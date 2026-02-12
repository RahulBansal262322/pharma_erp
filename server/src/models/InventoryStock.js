module.exports = (sequelize, DataTypes) => {
  const InventoryStock = sequelize.define('InventoryStock', {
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
      allowNull: false,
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
    quantity_on_hand: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    quantity_reserved: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    quantity_available: {
      type: DataTypes.VIRTUAL,
      get() {
        return this.getDataValue('quantity_on_hand') - this.getDataValue('quantity_reserved');
      },
    },
  }, {
    tableName: 'inventory_stock',
    underscored: true,
    timestamps: true,
    indexes: [
      { unique: true, fields: ['tenant_id', 'product_batch_id', 'warehouse_id', 'location_id'] },
    ],
  });

  InventoryStock.associate = (models) => {
    InventoryStock.belongsTo(models.Tenant, { foreignKey: 'tenant_id' });
    InventoryStock.belongsTo(models.Product, { foreignKey: 'product_id' });
    InventoryStock.belongsTo(models.ProductBatch, { foreignKey: 'product_batch_id' });
    InventoryStock.belongsTo(models.Warehouse, { foreignKey: 'warehouse_id' });
    InventoryStock.belongsTo(models.WarehouseLocation, { foreignKey: 'location_id' });
  };

  return InventoryStock;
};
