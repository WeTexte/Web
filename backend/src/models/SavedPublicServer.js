"use strict";

module.exports = (sequelize, DataTypes) => {
  const SavedPublicServer = sequelize.define(
    "SavedPublicServer",
    {
      userId: {
        type: DataTypes.CHAR(36),
        allowNull: false,
        primaryKey: true,
        field: "user_uuid",
      },
      publicServerId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        primaryKey: true,
        field: "public_server_id",
      },
    },
    {
      tableName: "saved_public_server",
      timestamps: false,
    }
  );

  SavedPublicServer.associate = (models) => {
    SavedPublicServer.belongsTo(models.User, {
      foreignKey: "userId",
      targetKey: "uuid",
      as: "user",
    });
    SavedPublicServer.belongsTo(models.PublicServer, {
      foreignKey: "publicServerId",
      as: "publicServer",
    });
  };

  return SavedPublicServer;
};
