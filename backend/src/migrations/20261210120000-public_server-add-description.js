"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Défensif : certaines bases existantes possèdent déjà la colonne
    // (initialisées hors migrations) — ADD COLUMN échouerait sinon.
    const [columns] = await queryInterface.sequelize.query(
      "SHOW COLUMNS FROM `public_server` LIKE 'description'"
    );
    if (columns.length === 0) {
      await queryInterface.addColumn("public_server", "description", {
        type: Sequelize.STRING(255),
        allowNull: true,
        after: "name",
      });
    }
  },

  async down(queryInterface) {
    await queryInterface.removeColumn("public_server", "description");
  },
};
