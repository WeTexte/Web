"use strict";

/** @type {import('sequelize-cli').Migration} */

module.exports = {
  async up(queryInterface) {
    const publicServers = [
      {
        id: 1,
        name: "Steam Server",
        ip: "192.168.1.10",
        port: 25565,
        serverCategoryId: 1,
      },
      {
        id: 2,
        name: "Dev Server",
        ip: "192.168.1.20",
        port: 3000,
        serverCategoryId: 2,
      },
      {
        id: 3,
        name: "Community Server",
        ip: "192.168.1.30",
        port: 8080,
        serverCategoryId: 3,
      },
      {
        id: 4,
        name: "Minecraft Survival",
        ip: "192.168.1.40",
        port: 25565,
        serverCategoryId: 4,
      },
      {
        id: 5,
        name: "Minecraft Creative",
        ip: "192.168.1.41",
        port: 25566,
        serverCategoryId: 4,
      },
      {
        id: 6,
        name: "Web Production",
        ip: "192.168.1.50",
        port: 443,
        serverCategoryId: 5,
      },
      {
        id: 7,
        name: "Web Development",
        ip: "192.168.1.51",
        port: 8080,
        serverCategoryId: 5,
      },
      {
        id: 8,
        name: "MySQL Database",
        ip: "192.168.1.60",
        port: 3306,
        serverCategoryId: 6,
      },
      {
        id: 9,
        name: "PostgreSQL Database",
        ip: "192.168.1.61",
        port: 5432,
        serverCategoryId: 6,
      },
      {
        id: 10,
        name: "Discord Bot",
        ip: "192.168.1.70",
        port: 3001,
        serverCategoryId: 3,
      },
      {
        id: 11,
        name: "TeamSpeak Server",
        ip: "192.168.1.71",
        port: 9987,
        serverCategoryId: 7,
      },
      {
        id: 12,
        name: "Gaming Arena",
        ip: "192.168.1.80",
        port: 27015,
        serverCategoryId: 1,
      },
      {
        id: 13,
        name: "Rust Server",
        ip: "192.168.1.81",
        port: 28015,
        serverCategoryId: 1,
      },
      {
        id: 14,
        name: "Counter Strike Server",
        ip: "192.168.1.82",
        port: 27016,
        serverCategoryId: 1,
      },
      {
        id: 15,
        name: "Media Server",
        ip: "192.168.1.90",
        port: 8096,
        serverCategoryId: 8,
      },
      {
        id: 16,
        name: "Streaming Server",
        ip: "192.168.1.91",
        port: 1935,
        serverCategoryId: 8,
      },
      {
        id: 17,
        name: "Node API",
        ip: "192.168.1.100",
        port: 4000,
        serverCategoryId: 2,
      },
      {
        id: 18,
        name: "React Development",
        ip: "192.168.1.101",
        port: 5173,
        serverCategoryId: 2,
      },
      {
        id: 19,
        name: "Community Discord",
        ip: "192.168.1.110",
        port: 3002,
        serverCategoryId: 3,
      },
      {
        id: 20,
        name: "Minecraft Modded",
        ip: "192.168.1.120",
        port: 25567,
        serverCategoryId: 4,
      },
    ];

    // Idempotence : n'insère que les serveurs publics absents (reseed sur base peuplée).
    const [existingRows] = await queryInterface.sequelize.query(
      "SELECT `id` FROM `public_server`"
    );
    const existingIds = new Set(existingRows.map((row) => row.id));
    const rowsToInsert = publicServers
      .filter((server) => !existingIds.has(server.id))
      .map(({ serverCategoryId, ...server }) => ({
        ...server,
        category_id: serverCategoryId,
      }));

    if (rowsToInsert.length > 0) {
      await queryInterface.bulkInsert("public_server", rowsToInsert);
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete("public_server", null, {});
  },
};
