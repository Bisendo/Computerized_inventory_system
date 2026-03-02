// models/Sale.js
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Sale = sequelize.define(
    'Sale',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      productId: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1
      },
      unitPrice: {
        type: DataTypes.FLOAT,
        allowNull: false
      },
      totalAmount: {
        type: DataTypes.FLOAT,
        allowNull: false
      },
      shopkeeperId: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      businessOwnerId: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      saleDate: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
      },
      productName: {
        type: DataTypes.STRING,
        allowNull: true
      },
      productCategory: {
        type: DataTypes.STRING,
        allowNull: true
      }
    },
    {
      tableName: 'Sales',
      timestamps: true
    }
  );

  // ✅ ADD ASSOCIATIONS HERE
  Sale.associate = (models) => {
    Sale.belongsTo(models.Products, {
      foreignKey: 'productId',
      as: 'product'
    });

    Sale.belongsTo(models.Users, {
      foreignKey: 'shopkeeperId',
      as: 'shopkeeper'
    });

    Sale.belongsTo(models.Users, {
      foreignKey: 'businessOwnerId',
      as: 'businessOwner'
    });
  };

  return Sale;
};
