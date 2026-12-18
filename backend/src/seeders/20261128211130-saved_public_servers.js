"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const savedPublicServers = [
      // Gabe
      { userId: "a1111111-1111-4111-8111-111111111111", publicServerId: 1 },
      { userId: "a1111111-1111-4111-8111-111111111111", publicServerId: 4 },
      { userId: "a1111111-1111-4111-8111-111111111111", publicServerId: 5 },
      { userId: "a1111111-1111-4111-8111-111111111111", publicServerId: 12 },

      // Mathis
      { userId: "a2222222-2222-4222-8222-222222222222", publicServerId: 2 },
      { userId: "a2222222-2222-4222-8222-222222222222", publicServerId: 7 },
      { userId: "a2222222-2222-4222-8222-222222222222", publicServerId: 17 },
      { userId: "a2222222-2222-4222-8222-222222222222", publicServerId: 18 },

      // Alex
      { userId: "a3333333-3333-4333-8333-333333333333", publicServerId: 3 },
      { userId: "a3333333-3333-4333-8333-333333333333", publicServerId: 10 },
      { userId: "a3333333-3333-4333-8333-333333333333", publicServerId: 19 },

      // Thomas
      { userId: "a4444444-4444-4444-8444-444444444444", publicServerId: 8 },
      { userId: "a4444444-4444-4444-8444-444444444444", publicServerId: 9 },
      { userId: "a4444444-4444-4444-8444-444444444444", publicServerId: 6 },

      // Lucas
      { userId: "a5555555-5555-4555-8555-555555555555", publicServerId: 12 },
      { userId: "a5555555-5555-4555-8555-555555555555", publicServerId: 13 },
      { userId: "a5555555-5555-4555-8555-555555555555", publicServerId: 14 },

      // Sarah
      { userId: "a6666666-6666-4666-8666-666666666666", publicServerId: 15 },
      { userId: "a6666666-6666-4666-8666-666666666666", publicServerId: 16 },
      { userId: "a6666666-6666-4666-8666-666666666666", publicServerId: 3 },

      // Maxime
      { userId: "a7777777-7777-4777-8777-777777777777", publicServerId: 4 },
      { userId: "a7777777-7777-4777-8777-777777777777", publicServerId: 5 },
      { userId: "a7777777-7777-4777-8777-777777777777", publicServerId: 20 },

      // Julien
      { userId: "a8888888-8888-4888-8888-888888888888", publicServerId: 1 },
      { userId: "a8888888-8888-4888-8888-888888888888", publicServerId: 2 },
      { userId: "a8888888-8888-4888-8888-888888888888", publicServerId: 17 },

      // Antoine
      { userId: "a9999999-9999-4999-8999-999999999999", publicServerId: 11 },
      { userId: "a9999999-9999-4999-8999-999999999999", publicServerId: 10 },

      // Emma
      { userId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", publicServerId: 3 },
      { userId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", publicServerId: 15 },
      { userId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", publicServerId: 19 },
    ];

    // Idempotence : ne réinsère que les enregistrements absents (clé composite
    // user_uuid+public_server_id) — évite l'échec d'un reseed sur base peuplée.
    const [existingRows] = await queryInterface.sequelize.query(
      "SELECT `user_uuid`, `public_server_id` FROM `saved_public_server`"
    );
    const existingPairs = new Set(
      existingRows.map((row) => `${row.user_uuid}:${row.public_server_id}`)
    );
    const rowsToInsert = savedPublicServers.filter(
      (entry) => !existingPairs.has(`${entry.userId}:${entry.publicServerId}`)
    ).map((entry) => ({
      user_uuid: entry.userId,
      public_server_id: entry.publicServerId,
    }));

    if (rowsToInsert.length > 0) {
      await queryInterface.bulkInsert("saved_public_server", rowsToInsert);
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete("saved_public_server", null, {});
  },
};
