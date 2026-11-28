"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    await queryInterface.bulkInsert("server_category", [
      { id: 1, name: "Gaming" },
      { id: 2, name: "Development" },
      { id: 3, name: "Community" },
      { id: 4, name: "Minecraft" },
      { id: 5, name: "Web Hosting" },
      { id: 6, name: "Database" },
      { id: 7, name: "Voice Chat" },
      { id: 8, name: "Media" },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete("server_category", null, {});
  },
};
