"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("user", {
      uuid: {
        type: Sequelize.CHAR(36),
        allowNull: false,
        primaryKey: true,
      },
      userName: {
        type: Sequelize.STRING(255),
        allowNull: false,
        unique: true,
      },
      pseudo: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },
      profilePicturePath: {
        type: Sequelize.STRING(255),
        allowNull: true,
        defaultValue: "/uploads/avatars/default.png",
      },
      password: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("user");
  },
};
