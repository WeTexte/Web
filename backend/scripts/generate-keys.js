"use strict";

/**
 * Régénération MANUELLE de la paire de clés RSA RS256 (logique mutualisée
 * avec src/utils/keys.js).
 *
 * La génération automatique au démarrage (clés absentes) est gérée par
 * src/utils/keys.js ; ce script sert à régénérer volontairement des clés.
 *
 * Usage :
 *   npm run generate-keys             # refuse si des clés existent déjà
 *   npm run generate-keys -- --force  # régénère (invalide les JWT émis)
 */

const fs = require("fs");
const { generateKeyPair, writeKeyPair, PRIVATE_KEY_PATH, PUBLIC_KEY_PATH } = require("../src/utils/keys");

const force = process.argv.includes("--force");

function main() {
  const keysAlreadyExist = fs.existsSync(PRIVATE_KEY_PATH) || fs.existsSync(PUBLIC_KEY_PATH);

  if (keysAlreadyExist && !force) {
    console.error("Des clés existent déjà :");
    console.error(`  - ${PRIVATE_KEY_PATH}`);
    console.error(`  - ${PUBLIC_KEY_PATH}`);
    console.error("Relancez avec « npm run generate-keys -- --force » pour les régénérer");
    console.error("(attention : tous les JWT déjà émis seront invalidés).");
    process.exit(1);
  }

  writeKeyPair(generateKeyPair());

  console.log("Nouvelle paire de clés RSA 2048 écrite :");
  console.log("  - private_key.pem (PKCS#8, lecture seule owner)");
  console.log("  - public_key.pem  (SPKI)");
}

main();
