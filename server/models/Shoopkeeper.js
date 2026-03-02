module.exports = (sequelize, DataTypes) => {
  const Shopkeeper = sequelize.define(
    "Shopkeeper",
    {
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: true,
      },

      // 🔥 FIX: This was missing but used in association
      ownerId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },

      storeName: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notEmpty: { msg: "Store name is required" },
        },
      },

      storeAddress: {
        type: DataTypes.STRING,
        allowNull: true,
      },

      storePhone: {
        type: DataTypes.STRING,
        allowNull: true,
      },

      storeEmail: {
        type: DataTypes.STRING,
        allowNull: true,
        validate: {
          isEmail: { msg: "Invalid email format" },
        },
      },

      storeLocation: {
        type: DataTypes.STRING,
        allowNull: true,
      },

      taxId: {
        type: DataTypes.STRING,
        allowNull: true,
      },

      businessLicense: {
        type: DataTypes.STRING,
        allowNull: true,
      },

      commissionRate: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false,
        defaultValue: 0.0,
        validate: {
          min: { args: [0], msg: "Commission rate cannot be negative" },
          max: { args: [100], msg: "Commission rate cannot exceed 100%" },
        },
      },

      totalSales: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0.0,
      },

      totalCommission: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0.0,
      },

      activeProducts: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },

      status: {
        type: DataTypes.ENUM("active", "inactive", "suspended", "pending"),
        allowNull: false,
        defaultValue: "active",
      },

      settings: {
        type: DataTypes.JSON,
        allowNull: true,
        defaultValue: {},
      },

      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      tableName: "shopkeepers",
      timestamps: true,
    }
  );

  // ================= ASSOCIATIONS =================
  Shopkeeper.associate = (models) => {
    // Shopkeeper belongs to a User account
    Shopkeeper.belongsTo(models.Users, {
      foreignKey: "userId",
      as: "user",
    });

    // Shopkeeper has an owner (also a User)
    Shopkeeper.belongsTo(models.Users, {
      foreignKey: "ownerId",
      as: "owner",
    });

    /**
     * ⚠️ Add these ONLY when those models exist correctly
     *
     * Shopkeeper.hasMany(models.Sales, { foreignKey: "shopkeeperId", as: "sales" });
     * Shopkeeper.hasMany(models.Inventory, { foreignKey: "shopkeeperId", as: "inventory" });
     * Shopkeeper.hasMany(models.Orders, { foreignKey: "shopkeeperId", as: "orders" });
     */
  };

  return Shopkeeper;
};
