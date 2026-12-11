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
    PrivateServer.hasMany(models.SavedPrivateServer, {
      foreignKey: "privateServerId",
      as: "savedByUsers",
    });
  };

  return PrivateServer;
};
