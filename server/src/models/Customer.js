module.exports = (sequelize, DataTypes) => {
  const Customer = sequelize.define('Customer', {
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
    type: {
      type: DataTypes.ENUM('pharmacy', 'hospital', 'clinic', 'retailer', 'wholesaler', 'other'),
      allowNull: false,
    },
    contact_person: {
      type: DataTypes.STRING(255),
    },
    email: {
      type: DataTypes.STRING(255),
    },
    phone: {
      type: DataTypes.STRING(50),
    },
    address: {
      type: DataTypes.TEXT,
    },
    city: {
      type: DataTypes.STRING(100),
    },
    state: {
      type: DataTypes.STRING(100),
    },
    postal_code: {
      type: DataTypes.STRING(20),
    },
    tax_id: {
      type: DataTypes.STRING(100),
    },
    credit_limit: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0,
    },
    outstanding_balance: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0,
    },
    payment_terms_days: {
      type: DataTypes.INTEGER,
      defaultValue: 30,
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    notes: {
      type: DataTypes.TEXT,
    },
  }, {
    tableName: 'customers',
    underscored: true,
    timestamps: true,
  });

  Customer.associate = (models) => {
    Customer.belongsTo(models.Tenant, { foreignKey: 'tenant_id' });
    Customer.hasMany(models.SalesOrder, { foreignKey: 'customer_id' });
    Customer.hasMany(models.Invoice, { foreignKey: 'customer_id' });
    Customer.hasMany(models.Payment, { foreignKey: 'customer_id' });
  };

  return Customer;
};
