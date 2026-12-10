"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("public_server", "description", {
      type: Sequelize.STRING(255),
      allowNull: true,
      after: "name",
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn("public_server", "description");
  },
};
