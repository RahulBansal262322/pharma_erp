module.exports = (sequelize, DataTypes) => {
  const PurchaseOrder = sequelize.define('PurchaseOrder', {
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
    supplier_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'suppliers', key: 'id' },
    },
    status: {
      type: DataTypes.ENUM(
        'draft', 'pending_approval', 'approved', 'ordered',
        'partially_received', 'received', 'cancelled'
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
    receiving_warehouse_id: {
      type: DataTypes.UUID,
      references: { model: 'warehouses', key: 'id' },
    },
  }, {
    tableName: 'purchase_orders',
    underscored: true,
    timestamps: true,
    indexes: [
      { unique: true, fields: ['tenant_id', 'order_number'] },
    ],
  });

  PurchaseOrder.associate = (models) => {
    PurchaseOrder.belongsTo(models.Tenant, { foreignKey: 'tenant_id' });
    PurchaseOrder.belongsTo(models.Supplier, { foreignKey: 'supplier_id' });
    PurchaseOrder.belongsTo(models.User, { as: 'creator', foreignKey: 'created_by' });
    PurchaseOrder.belongsTo(models.User, { as: 'approver', foreignKey: 'approved_by' });
    PurchaseOrder.belongsTo(models.Warehouse, { as: 'receivingWarehouse', foreignKey: 'receiving_warehouse_id' });
    PurchaseOrder.hasMany(models.PurchaseOrderItem, { foreignKey: 'purchase_order_id', as: 'items' });
  };

  return PurchaseOrder;
};
