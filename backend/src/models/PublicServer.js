"use strict";

module.exports = (sequelize, DataTypes) => {
  const PublicServer = sequelize.define(
    "PublicServer",
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      description: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      ip: {
        type: DataTypes.STRING(45),
        allowNull: false,
      },
      port: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      serverCategoryId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      profilePicturePath: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
    },
    {
      tableName: "public_server",
      timestamps: false,
    }
  );

  PublicServer.associate = (models) => {
    PublicServer.belongsTo(models.ServerCategory, {
      foreignKey: "serverCategoryId",
      as: "category",
    });
    PublicServer.hasMany(models.SavedPublicServer, {
      foreignKey: "publicServerId",
      as: "savedByUsers",
    });
  };

  return PublicServer;
};
