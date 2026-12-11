"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const categories = [
      { id: 1, name: "Gaming" },
      { id: 2, name: "Development" },
      { id: 3, name: "Community" },
      { id: 4, name: "Minecraft" },
      { id: 5, name: "Web Hosting" },
      { id: 6, name: "Database" },
      { id: 7, name: "Voice Chat" },
      { id: 8, name: "Media" },
    ];

    // Idempotence : n'insère que les catégories absentes (reseed sur base peuplée).
    const [existingRows] = await queryInterface.sequelize.query(
      "SELECT `id` FROM `server_category`"
    );
    const existingIds = new Set(existingRows.map((row) => row.id));
    const rowsToInsert = categories.filter((category) => !existingIds.has(category.id));

    if (rowsToInsert.length > 0) {
      await queryInterface.bulkInsert("server_category", rowsToInsert);
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete("server_category", null, {});
  },
};
