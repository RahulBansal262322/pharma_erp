module.exports = (sequelize, DataTypes) => {
  const WarehouseLocation = sequelize.define('WarehouseLocation', {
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
    warehouse_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'warehouses', key: 'id' },
    },
    aisle: { type: DataTypes.STRING(20) },
    rack: { type: DataTypes.STRING(20) },
    shelf: { type: DataTypes.STRING(20) },
    bin: { type: DataTypes.STRING(20) },
    label: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  }, {
    tableName: 'warehouse_locations',
    underscored: true,
    timestamps: true,
  });

  WarehouseLocation.associate = (models) => {
    WarehouseLocation.belongsTo(models.Tenant, { foreignKey: 'tenant_id' });
    WarehouseLocation.belongsTo(models.Warehouse, { foreignKey: 'warehouse_id' });
    WarehouseLocation.hasMany(models.InventoryStock, { foreignKey: 'location_id' });
  };

  return WarehouseLocation;
};
