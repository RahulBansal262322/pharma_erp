module.exports = (sequelize, DataTypes) => {
  const Supplier = sequelize.define('Supplier', {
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
    payment_terms_days: {
      type: DataTypes.INTEGER,
      defaultValue: 30,
    },
    lead_time_days: {
      type: DataTypes.INTEGER,
      defaultValue: 7,
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    notes: {
      type: DataTypes.TEXT,
    },
  }, {
    tableName: 'suppliers',
    underscored: true,
    timestamps: true,
  });

  Supplier.associate = (models) => {
    Supplier.belongsTo(models.Tenant, { foreignKey: 'tenant_id' });
    Supplier.hasMany(models.PurchaseOrder, { foreignKey: 'supplier_id' });
  };

  return Supplier;
};
