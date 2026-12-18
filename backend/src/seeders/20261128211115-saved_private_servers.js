"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const savedPrivateServers = [
      { userId: "a1111111-1111-4111-8111-111111111111", privateServerId: 1 },
      { userId: "a1111111-1111-4111-8111-111111111111", privateServerId: 2 },
      { userId: "a1111111-1111-4111-8111-111111111111", privateServerId: 3 },

      { userId: "a2222222-2222-4222-8222-222222222222", privateServerId: 2 },
      { userId: "a2222222-2222-4222-8222-222222222222", privateServerId: 4 },

      { userId: "a3333333-3333-4333-8333-333333333333", privateServerId: 3 },
      { userId: "a3333333-3333-4333-8333-333333333333", privateServerId: 5 },
      { userId: "a3333333-3333-4333-8333-333333333333", privateServerId: 6 },

      { userId: "a4444444-4444-4444-8444-444444444444", privateServerId: 7 },
      { userId: "a4444444-4444-4444-8444-444444444444", privateServerId: 8 },

      { userId: "a5555555-5555-4555-8555-555555555555", privateServerId: 1 },
      { userId: "a5555555-5555-4555-8555-555555555555", privateServerId: 9 },

      { userId: "a6666666-6666-4666-8666-666666666666", privateServerId: 10 },
      { userId: "a6666666-6666-4666-8666-666666666666", privateServerId: 11 },

      { userId: "a7777777-7777-4777-8777-777777777777", privateServerId: 12 },
      { userId: "a7777777-7777-4777-8777-777777777777", privateServerId: 13 },

      { userId: "a8888888-8888-4888-8888-888888888888", privateServerId: 14 },

      { userId: "a9999999-9999-4999-8999-999999999999", privateServerId: 15 },

      { userId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", privateServerId: 3 },
      { userId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", privateServerId: 8 },
    ];

    // Idempotence : ne réinsère que les enregistrements absents (clé composite
    // user_uuid+private_server_id) — évite l'échec d'un reseed sur base peuplée.
    const [existingRows] = await queryInterface.sequelize.query(
      "SELECT `user_uuid`, `private_server_id` FROM `saved_private_server`"
    );
    const existingPairs = new Set(
      existingRows.map((row) => `${row.user_uuid}:${row.private_server_id}`)
    );
    const rowsToInsert = savedPrivateServers.filter(
      (entry) => !existingPairs.has(`${entry.userId}:${entry.privateServerId}`)
    ).map((entry) => ({
      user_uuid: entry.userId,
      private_server_id: entry.privateServerId,
    }));

    if (rowsToInsert.length > 0) {
      await queryInterface.bulkInsert("saved_private_server", rowsToInsert);
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete("saved_private_server", null, {});
  },
};
