"use strict";

module.exports = (sequelize, DataTypes) => {
  const SavedPublicServer = sequelize.define(
    "SavedPublicServer",
    {
      userId: {
        type: DataTypes.CHAR(36),
        allowNull: false,
      },
      publicServerId: {
        type: DataTypes.INTEGER,
        allowNull: false,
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
