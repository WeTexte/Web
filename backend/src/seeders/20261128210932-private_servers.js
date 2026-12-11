"use strict";

/** @type {import('sequelize-cli').Migration} */

module.exports = {
  async up(queryInterface) {
    const privateServers = [
      { id: 1, ip: "192.168.2.10", port: 25565 },
      { id: 2, ip: "192.168.2.20", port: 3000 },
      { id: 3, ip: "192.168.2.30", port: 8080 },
      { id: 4, ip: "192.168.2.40", port: 27015 },
      { id: 5, ip: "192.168.2.50", port: 3306 },
      { id: 6, ip: "192.168.2.60", port: 5432 },
      { id: 7, ip: "192.168.2.70", port: 22 },
      { id: 8, ip: "192.168.2.80", port: 443 },
      { id: 9, ip: "192.168.2.90", port: 25566 },
      { id: 10, ip: "192.168.2.100", port: 8081 },
      { id: 11, ip: "10.0.0.10", port: 3000 },
      { id: 12, ip: "10.0.0.20", port: 27016 },
      { id: 13, ip: "10.0.0.30", port: 9000 },
      { id: 14, ip: "10.0.0.40", port: 5000 },
      { id: 15, ip: "10.0.0.50", port: 6379 },
    ];

    // Idempotence : n'insère que les serveurs privés absents (reseed sur base peuplée).
    const [existingRows] = await queryInterface.sequelize.query(
      "SELECT `id` FROM `private_server`"
    );
    const existingIds = new Set(existingRows.map((row) => row.id));
    const rowsToInsert = privateServers.filter((server) => !existingIds.has(server.id));

    if (rowsToInsert.length > 0) {
      await queryInterface.bulkInsert("private_server", rowsToInsert);
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete("private_server", null, {});
  },
};
