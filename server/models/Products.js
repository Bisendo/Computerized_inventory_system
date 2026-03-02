// models/Products.js
module.exports = (sequelize, DataTypes) => {
  const Products = sequelize.define('Products', {
    description: { type: DataTypes.TEXT, allowNull: false },
    category: { type: DataTypes.STRING, allowNull: false },
    purchasePrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    salesPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    stockQuantity: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    image: { type: DataTypes.STRING },
    userId: { type: DataTypes.INTEGER, allowNull: false }
  });

  Products.associate = (models) => {
    Products.belongsTo(models.Users, {
      foreignKey: 'userId',
      as: 'owner',
      onDelete: 'CASCADE'
    });

    // ✅ VERY IMPORTANT
    Products.hasMany(models.Sale, {
      foreignKey: 'productId',
      as: 'sales'
    });
  };

  return Products;
};
