module.exports = (sequelize, DataTypes) => {
  const Invoice = sequelize.define('Invoice', {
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
    invoice_number: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    sales_order_id: {
      type: DataTypes.UUID,
      references: { model: 'sales_orders', key: 'id' },
    },
    customer_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'customers', key: 'id' },
    },
    status: {
      type: DataTypes.ENUM('draft', 'sent', 'partially_paid', 'paid', 'overdue', 'cancelled'),
      defaultValue: 'draft',
    },
    issue_date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    due_date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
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
    amount_paid: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0,
    },
    balance_due: {
      type: DataTypes.VIRTUAL,
      get() {
        return parseFloat(this.getDataValue('total_amount') || 0) - parseFloat(this.getDataValue('amount_paid') || 0);
      },
    },
    notes: {
      type: DataTypes.TEXT,
    },
    created_by: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'users', key: 'id' },
    },
  }, {
    tableName: 'invoices',
    underscored: true,
    timestamps: true,
    indexes: [
      { unique: true, fields: ['tenant_id', 'invoice_number'] },
    ],
  });

  Invoice.associate = (models) => {
    Invoice.belongsTo(models.Tenant, { foreignKey: 'tenant_id' });
    Invoice.belongsTo(models.SalesOrder, { foreignKey: 'sales_order_id' });
    Invoice.belongsTo(models.Customer, { foreignKey: 'customer_id' });
    Invoice.belongsTo(models.User, { as: 'creator', foreignKey: 'created_by' });
    Invoice.hasMany(models.InvoiceItem, { foreignKey: 'invoice_id', as: 'items' });
    Invoice.hasMany(models.Payment, { foreignKey: 'invoice_id' });
  };

  return Invoice;
};
