"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    await queryInterface.bulkInsert("user", [
      {
        uuid: "a1111111-1111-4111-8111-111111111111",
        userName: "gabe",
        pseudo: "gabe newell",
        profilePicturePath: "john.png",
        password: "$2b$10$PLACEHOLDER",
      },
      {
        uuid: "a2222222-2222-4222-8222-222222222222",
        userName: "mathis",
        pseudo: "PD",
        profilePicturePath: "truc.png",
        password: "$2b$10$PLACEHOLDER",
      },
      {
        uuid: "a3333333-3333-4333-8333-333333333333",
        userName: "alex",
        pseudo: "AlexDev",
        profilePicturePath: "alex.png",
        password: "$2b$10$PLACEHOLDER",
      },
      {
        uuid: "a4444444-4444-4444-8444-444444444444",
        userName: "thomas",
        pseudo: "Tom",
        profilePicturePath: "tom.png",
        password: "$2b$10$PLACEHOLDER",
      },
      {
        uuid: "a5555555-5555-4555-8555-555555555555",
        userName: "lucas",
        pseudo: "Lulu",
        profilePicturePath: "lucas.png",
        password: "$2b$10$PLACEHOLDER",
      },
      {
        uuid: "a6666666-6666-4666-8666-666666666666",
        userName: "sarah",
        pseudo: "Sarah",
        profilePicturePath: "sarah.png",
        password: "$2b$10$PLACEHOLDER",
      },
      {
        uuid: "a7777777-7777-4777-8777-777777777777",
        userName: "maxime",
        pseudo: "Max",
        profilePicturePath: "max.png",
        password: "$2b$10$PLACEHOLDER",
      },
      {
        uuid: "a8888888-8888-4888-8888-888888888888",
        userName: "julien",
        pseudo: "Juju",
        profilePicturePath: "julien.png",
        password: "$2b$10$PLACEHOLDER",
      },
      {
        uuid: "a9999999-9999-4999-8999-999999999999",
        userName: "antoine",
        pseudo: "Anto",
        profilePicturePath: "antoine.png",
        password: "$2b$10$PLACEHOLDER",
      },
      {
        uuid: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        userName: "emma",
        pseudo: "Emma",
        profilePicturePath: "emma.png",
        password: "$2b$10$PLACEHOLDER",
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete("user", null, {});
  },
};
