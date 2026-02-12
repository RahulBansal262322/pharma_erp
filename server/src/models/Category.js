module.exports = (sequelize, DataTypes) => {
  const Category = sequelize.define('Category', {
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
    description: {
      type: DataTypes.TEXT,
    },
    parent_id: {
      type: DataTypes.UUID,
      references: { model: 'categories', key: 'id' },
    },
  }, {
    tableName: 'categories',
    underscored: true,
    timestamps: true,
  });

  Category.associate = (models) => {
    Category.belongsTo(models.Tenant, { foreignKey: 'tenant_id' });
    Category.belongsTo(models.Category, { as: 'parent', foreignKey: 'parent_id' });
    Category.hasMany(models.Category, { as: 'children', foreignKey: 'parent_id' });
    Category.hasMany(models.Product, { foreignKey: 'category_id' });
  };

  return Category;
};
