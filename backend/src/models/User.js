"use strict";

module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define(
    "User",
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      uuid: {
        type: DataTypes.CHAR(36),
        allowNull: false,
        unique: true,
      },
      userName: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
      },
      pseudo: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      profilePicturePath: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      password: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
    },
    {
      tableName: "user",
      timestamps: false,
    }
  );

  User.associate = (models) => {
    User.hasMany(models.SavedPublicServer, {
      foreignKey: "userId",
      sourceKey: "uuid",
      as: "savedPublicServers",
    });
    User.hasMany(models.SavedPrivateServer, {
      foreignKey: "userId",
      sourceKey: "uuid",
      as: "savedPrivateServers",
    });
  };

  return User;
};
