"use strict";

/**
 * Gestion des clés RSA RS256 utilisées pour signer et vérifier les JWT.
 *
 *  - Chemins par défaut : backend/keys/{private_key.pem,public_key.pem}.
 *    Surcharge possible via JWT_KEYS_DIR, JWT_PRIVATE_KEY_PATH ou
 *    JWT_PUBLIC_KEY_PATH (utile en conteneur : voir Docker/Dockerfile).
 *  - Si l'une des deux clés est absente, une paire RSA 2048 bits est
 *    générée automatiquement (privée PKCS#8 en 0600, publique SPKI) dans
 *    le répertoire cible, créé si besoin. Les clés existantes ne sont
 *    jamais écrasées par ce mécanisme.
 *  - Régénération manuelle/volontaire : « npm run generate-keys »
 *    (--force pour écraser), qui réutilise les fonctions de ce module.
 */

const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const KEYS_DIR = process.env.JWT_KEYS_DIR || path.resolve(__dirname, "..", "..", "keys");
const PRIVATE_KEY_PATH = process.env.JWT_PRIVATE_KEY_PATH || path.join(KEYS_DIR, "private_key.pem");
const PUBLIC_KEY_PATH = process.env.JWT_PUBLIC_KEY_PATH || path.join(KEYS_DIR, "public_key.pem");

let cachedPrivateKey = null;
let cachedPublicKey = null;

/** Génère une paire RSA 2048 bits : privée PKCS#8 PEM + publique SPKI PEM. */
function generateKeyPair() {
  return crypto.generateKeyPairSync("rsa", {
    modulusLength: 2048,
    publicKeyEncoding: { type: "spki", format: "pem" },
    privateKeyEncoding: { type: "pkcs8", format: "pem" },
  });
}

/** Écrit la paire dans le répertoire cible (créé si besoin) puis vide le cache. */
function writeKeyPair({ privateKey, publicKey }) {
  fs.mkdirSync(path.dirname(PRIVATE_KEY_PATH), { recursive: true });
  fs.mkdirSync(path.dirname(PUBLIC_KEY_PATH), { recursive: true });

  fs.writeFileSync(PRIVATE_KEY_PATH, privateKey, { mode: 0o600 });
  fs.writeFileSync(PUBLIC_KEY_PATH, publicKey, { mode: 0o644 });

  // writeFileSync n'applique « mode » que création : on garantit 0600 aussi en remplacement.
  fs.chmodSync(PRIVATE_KEY_PATH, 0o600);

  cachedPrivateKey = null;
  cachedPublicKey = null;
}

/** Vrai si les deux fichiers de clés sont présents. */
function keysExist() {
  return fs.existsSync(PRIVATE_KEY_PATH) && fs.existsSync(PUBLIC_KEY_PATH);
}

/**
 * Génère et écrit la paire de clés si l'une des deux fichiers est absent.
 * Journalise un message clair ; ne fait rien (n'écrase rien) si les clés
 * existent déjà. Retourne true si une génération a eu lieu.
 */
function ensureKeys() {
  if (keysExist()) {
    return false;
  }

  console.log(
    `[clés RSA] Clé absente — génération automatique d'une paire RSA 2048 bits dans ${path.dirname(PRIVATE_KEY_PATH)}…`
  );
  writeKeyPair(generateKeyPair());
  console.log("[clés RSA] private_key.pem (PKCS#8, 0600) et public_key.pem (SPKI) générés.");

  return true;
}

function getPrivateKey() {
  ensureKeys();
  if (!cachedPrivateKey) {
    cachedPrivateKey = fs.readFileSync(PRIVATE_KEY_PATH, "utf8");
  }
  return cachedPrivateKey;
}

function getPublicKey() {
  ensureKeys();
  if (!cachedPublicKey) {
    cachedPublicKey = fs.readFileSync(PUBLIC_KEY_PATH, "utf8");
  }
  return cachedPublicKey;
}

module.exports = {
  KEYS_DIR,
  PRIVATE_KEY_PATH,
  PUBLIC_KEY_PATH,
  generateKeyPair,
  writeKeyPair,
  keysExist,
  ensureKeys,
  getPrivateKey,
  getPublicKey,
};
