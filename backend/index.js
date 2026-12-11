"use strict";

const app = require("./src/app");
const { ensureKeys } = require("./src/utils/keys");

// Génère automatiquement la paire RSA 2048 au premier démarrage si absente.
ensureKeys();

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`Serveur Web WeText en écoute sur le port ${port}`);
});
