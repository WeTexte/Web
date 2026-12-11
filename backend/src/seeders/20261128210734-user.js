"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const users = [
      {
        uuid: "a1111111-1111-4111-8111-111111111111",
        userName: "gabe",
        pseudo: "gabe newell",
        profilePicturePath: "john.png",
        password: "$2b$10$mg9jz1JHF.QW3ouIgqdcEO0z4Muca08kDMjD64nhhZ22uaFaNZ5Pq",
      },
      {
        uuid: "a2222222-2222-4222-8222-222222222222",
        userName: "mathis",
        pseudo: "PD",
        profilePicturePath: "truc.png",
        password: "$2b$10$mg9jz1JHF.QW3ouIgqdcEO0z4Muca08kDMjD64nhhZ22uaFaNZ5Pq",
      },
      {
        uuid: "a3333333-3333-4333-8333-333333333333",
        userName: "alex",
        pseudo: "AlexDev",
        profilePicturePath: "alex.png",
        password: "$2b$10$mg9jz1JHF.QW3ouIgqdcEO0z4Muca08kDMjD64nhhZ22uaFaNZ5Pq",
      },
      {
        uuid: "a4444444-4444-4444-8444-444444444444",
        userName: "thomas",
        pseudo: "Tom",
        profilePicturePath: "tom.png",
        password: "$2b$10$mg9jz1JHF.QW3ouIgqdcEO0z4Muca08kDMjD64nhhZ22uaFaNZ5Pq",
      },
      {
        uuid: "a5555555-5555-4555-8555-555555555555",
        userName: "lucas",
        pseudo: "Lulu",
        profilePicturePath: "lucas.png",
        password: "$2b$10$mg9jz1JHF.QW3ouIgqdcEO0z4Muca08kDMjD64nhhZ22uaFaNZ5Pq",
      },
      {
        uuid: "a6666666-6666-4666-8666-666666666666",
        userName: "sarah",
        pseudo: "Sarah",
        profilePicturePath: "sarah.png",
        password: "$2b$10$mg9jz1JHF.QW3ouIgqdcEO0z4Muca08kDMjD64nhhZ22uaFaNZ5Pq",
      },
      {
        uuid: "a7777777-7777-4777-8777-777777777777",
        userName: "maxime",
        pseudo: "Max",
        profilePicturePath: "max.png",
        password: "$2b$10$mg9jz1JHF.QW3ouIgqdcEO0z4Muca08kDMjD64nhhZ22uaFaNZ5Pq",
      },
      {
        uuid: "a8888888-8888-4888-8888-888888888888",
        userName: "julien",
        pseudo: "Juju",
        profilePicturePath: "julien.png",
        password: "$2b$10$mg9jz1JHF.QW3ouIgqdcEO0z4Muca08kDMjD64nhhZ22uaFaNZ5Pq",
      },
      {
        uuid: "a9999999-9999-4999-8999-999999999999",
        userName: "antoine",
        pseudo: "Anto",
        profilePicturePath: "antoine.png",
        password: "$2b$10$mg9jz1JHF.QW3ouIgqdcEO0z4Muca08kDMjD64nhhZ22uaFaNZ5Pq",
      },
      {
        uuid: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        userName: "emma",
        pseudo: "Emma",
        profilePicturePath: "emma.png",
        password: "$2b$10$mg9jz1JHF.QW3ouIgqdcEO0z4Muca08kDMjD64nhhZ22uaFaNZ5Pq",
      },
    ];

    // Idempotence : la contrainte UNIQUE sur userName/uuid ferait échouer un
    // reseed sur une base déjà peuplée (« Validation error » côté CLI) — on
    // n'insère que les utilisateurs absents.
    const [existingRows] = await queryInterface.sequelize.query(
      "SELECT `userName` FROM `user`"
    );
    const existingUserNames = new Set(existingRows.map((row) => row.userName));
    const rowsToInsert = users.filter((user) => !existingUserNames.has(user.userName));

    if (rowsToInsert.length > 0) {
      await queryInterface.bulkInsert("user", rowsToInsert);
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete("user", null, {});
  },
};
