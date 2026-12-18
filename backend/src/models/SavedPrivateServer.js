"use strict";

module.exports = (sequelize, DataTypes) => {
  const SavedPrivateServer = sequelize.define(
    "SavedPrivateServer",
    {
      userId: {
        type: DataTypes.CHAR(36),
        allowNull: false,
        primaryKey: true,
        field: "user_uuid",
      },
      privateServerId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        primaryKey: true,
        field: "private_server_id",
      },
    },
    {
      tableName: "saved_private_server",
      timestamps: false,
    }
  );

  SavedPrivateServer.associate = (models) => {
    SavedPrivateServer.belongsTo(models.User, {
      foreignKey: "userId",
      targetKey: "uuid",
      as: "user",
    });
    SavedPrivateServer.belongsTo(models.PrivateServer, {
      foreignKey: "privateServerId",
      as: "privateServer",
    });
  };

  return SavedPrivateServer;
};
