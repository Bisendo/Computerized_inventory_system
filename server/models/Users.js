module.exports = (sequelize, DataTypes) => {
  const Users = sequelize.define("Users", {
    firstName: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: { notEmpty: { msg: "First name is required" } }
    },
    lastName: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: { notEmpty: { msg: "Last name is required" } }
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: { msg: "Email already exists" },
      validate: {
        isEmail: { msg: "Invalid email format" },
        notEmpty: { msg: "Email is required" }
      }
    },
    phoneNumber: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: { notEmpty: { msg: "Phone number is required" } }
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: { msg: "Password is required" },
        len: { args: [6, 100], msg: "Password must be at least 6 characters" }
      }
    },
    role: {
      type: DataTypes.ENUM("owner", "shopkeeper"),
      allowNull: false,
      defaultValue: "owner"
    },
    ownerId: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    storeName: DataTypes.STRING,
    status: {
      type: DataTypes.ENUM("active", "inactive", "suspended"),
      defaultValue: "active"
    },
    lastLogin: DataTypes.DATE,
    emailVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    verificationToken: DataTypes.STRING,
    resetPasswordToken: DataTypes.STRING,
    resetPasswordExpires: DataTypes.DATE
  });

  Users.associate = (models) => {
    Users.belongsTo(models.Users, {
      as: "Owner",
      foreignKey: "ownerId",
      constraints: false,
    });

    Users.hasMany(models.Users, {
      as: "Shopkeepers",
      foreignKey: "ownerId",
      constraints: false,
    });
  };

  Users.prototype.toJSON = function () {
    const values = { ...this.get() };
    delete values.password;
    delete values.resetPasswordToken;
    delete values.resetPasswordExpires;
    delete values.verificationToken;
    return values;
  };

  return Users;
};
