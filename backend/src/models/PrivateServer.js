"use strict";

module.exports = (sequelize, DataTypes) => {
  const PrivateServer = sequelize.define(
    "PrivateServer",
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      ip: {
        type: DataTypes.STRING(45),
        allowNull: false,
      },
      port: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
    },
    {
      tableName: "private_server",
      timestamps: false,
    }
  );

  PrivateServer.associate = (models) => {
    PrivateServer.belongsToMany(models.User, {
      through: models.SavedPrivateServer,
      foreignKey: "privateServerId",
      otherKey: "userId",
      as: "savedByUsers",
    });
  };

  return PrivateServer;
};
