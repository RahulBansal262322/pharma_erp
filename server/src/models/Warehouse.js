module.exports = (sequelize, DataTypes) => {
  const Warehouse = sequelize.define('Warehouse', {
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
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    code: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    address: {
      type: DataTypes.TEXT,
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  }, {
    tableName: 'warehouses',
    underscored: true,
    timestamps: true,
    indexes: [
      { unique: true, fields: ['tenant_id', 'code'] },
    ],
  });

  Warehouse.associate = (models) => {
    Warehouse.belongsTo(models.Tenant, { foreignKey: 'tenant_id' });
    Warehouse.hasMany(models.WarehouseLocation, { foreignKey: 'warehouse_id' });
    Warehouse.hasMany(models.InventoryStock, { foreignKey: 'warehouse_id' });
  };

  return Warehouse;
};
