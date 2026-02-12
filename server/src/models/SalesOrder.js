module.exports = (sequelize, DataTypes) => {
  const SalesOrder = sequelize.define('SalesOrder', {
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
    order_number: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    customer_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'customers', key: 'id' },
    },
    status: {
      type: DataTypes.ENUM(
        'draft', 'pending_approval', 'approved', 'processing',
        'dispatched', 'delivered', 'cancelled'
      ),
      defaultValue: 'draft',
    },
    order_date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    expected_delivery_date: {
      type: DataTypes.DATEONLY,
    },
    subtotal: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0,
    },
    tax_amount: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0,
    },
    discount_amount: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0,
    },
    total_amount: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0,
    },
    notes: {
      type: DataTypes.TEXT,
    },
    approved_by: {
      type: DataTypes.UUID,
      references: { model: 'users', key: 'id' },
    },
    approved_at: {
      type: DataTypes.DATE,
    },
    created_by: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'users', key: 'id' },
    },
    warehouse_id: {
      type: DataTypes.UUID,
      references: { model: 'warehouses', key: 'id' },
    },
  }, {
    tableName: 'sales_orders',
    underscored: true,
    timestamps: true,
    indexes: [
      { unique: true, fields: ['tenant_id', 'order_number'] },
    ],
  });

  SalesOrder.associate = (models) => {
    SalesOrder.belongsTo(models.Tenant, { foreignKey: 'tenant_id' });
    SalesOrder.belongsTo(models.Customer, { foreignKey: 'customer_id' });
    SalesOrder.belongsTo(models.User, { as: 'creator', foreignKey: 'created_by' });
    SalesOrder.belongsTo(models.User, { as: 'approver', foreignKey: 'approved_by' });
    SalesOrder.belongsTo(models.Warehouse, { foreignKey: 'warehouse_id' });
    SalesOrder.hasMany(models.SalesOrderItem, { foreignKey: 'sales_order_id', as: 'items' });
    SalesOrder.hasMany(models.Invoice, { foreignKey: 'sales_order_id' });
  };

  return SalesOrder;
};
