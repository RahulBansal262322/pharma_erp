module.exports = (sequelize, DataTypes) => {
  const CreditNote = sequelize.define('CreditNote', {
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
    credit_note_number: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    invoice_id: {
      type: DataTypes.UUID,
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
    reason: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('draft', 'issued', 'applied', 'cancelled'),
      defaultValue: 'draft',
    },
    issued_date: {
      type: DataTypes.DATEONLY,
      defaultValue: DataTypes.NOW,
    },
    created_by: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'users', key: 'id' },
    },
  }, {
    tableName: 'credit_notes',
    underscored: true,
    timestamps: true,
  });

  CreditNote.associate = (models) => {
    CreditNote.belongsTo(models.Tenant, { foreignKey: 'tenant_id' });
    CreditNote.belongsTo(models.Invoice, { foreignKey: 'invoice_id' });
    CreditNote.belongsTo(models.Customer, { foreignKey: 'customer_id' });
    CreditNote.belongsTo(models.User, { as: 'creator', foreignKey: 'created_by' });
  };

  return CreditNote;
};
