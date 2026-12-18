"use strict";

module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define(
    "User",
    {
      uuid: {
        type: DataTypes.CHAR(36),
        allowNull: false,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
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
    User.belongsToMany(models.PublicServer, {
      through: models.SavedPublicServer,
      foreignKey: "userId",
      otherKey: "publicServerId",
      sourceKey: "uuid",
      as: "publicServers",
    });
    User.belongsToMany(models.PrivateServer, {
      through: models.SavedPrivateServer,
      foreignKey: "userId",
      otherKey: "privateServerId",
      sourceKey: "uuid",
      as: "privateServers",
    });
  };

  return User;
};
