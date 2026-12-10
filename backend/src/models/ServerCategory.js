"use strict";

module.exports = (sequelize, DataTypes) => {
  const ServerCategory = sequelize.define(
    "ServerCategory",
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
    },
    {
      tableName: "server_category",
      timestamps: false,
    }
  );

  ServerCategory.associate = (models) => {
    ServerCategory.hasMany(models.PublicServer, {
      foreignKey: "serverCategoryId",
      as: "publicServers",
    });
  };

  return ServerCategory;
};
