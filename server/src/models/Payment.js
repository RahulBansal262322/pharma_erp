module.exports = (sequelize, DataTypes) => {
  const Payment = sequelize.define('Payment', {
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
    payment_number: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    invoice_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'invoices', key: 'id' },
    },
    customer_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'customers', key: 'id' },
    },
    amount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },
    payment_method: {
      type: DataTypes.ENUM('cash', 'bank_transfer', 'cheque', 'upi', 'other'),
      allowNull: false,
    },
    payment_date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    reference_number: {
      type: DataTypes.STRING(100),
    },
    notes: {
      type: DataTypes.TEXT,
    },
    recorded_by: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'users', key: 'id' },
    },
  }, {
    tableName: 'payments',
    underscored: true,
    timestamps: true,
    updatedAt: false,
    indexes: [
      { unique: true, fields: ['tenant_id', 'payment_number'] },
    ],
  });

  Payment.associate = (models) => {
    Payment.belongsTo(models.Tenant, { foreignKey: 'tenant_id' });
    Payment.belongsTo(models.Invoice, { foreignKey: 'invoice_id' });
    Payment.belongsTo(models.Customer, { foreignKey: 'customer_id' });
    Payment.belongsTo(models.User, { as: 'recorder', foreignKey: 'recorded_by' });
  };

  return Payment;
};
