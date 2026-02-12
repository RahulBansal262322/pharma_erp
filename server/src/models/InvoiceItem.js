module.exports = (sequelize, DataTypes) => {
  const InvoiceItem = sequelize.define('InvoiceItem', {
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
    invoice_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'invoices', key: 'id' },
    },
    product_id: {
      type: DataTypes.UUID,
      references: { model: 'products', key: 'id' },
    },
    description: {
      type: DataTypes.STRING(255),
      allowNull: false,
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
    tableName: 'invoice_items',
    underscored: true,
    timestamps: true,
    updatedAt: false,
  });

  InvoiceItem.associate = (models) => {
    InvoiceItem.belongsTo(models.Tenant, { foreignKey: 'tenant_id' });
    InvoiceItem.belongsTo(models.Invoice, { foreignKey: 'invoice_id' });
    InvoiceItem.belongsTo(models.Product, { foreignKey: 'product_id' });
  };

  return InvoiceItem;
};
