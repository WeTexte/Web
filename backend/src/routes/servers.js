"use strict";

/**
 * Routes des serveurs :
 *  - POST /api/v1/servers/list
 *  - POST /api/v1/servers/private/add
 */

const express = require("express");
const net = require("net");
const db = require("../models");
const authenticate = require("../middlewares/authenticate");

const router = express.Router();

/**
 * Annuaire des serveurs publics (avec leur catégorie), IDs des serveurs
 * publics sauvegardés par l'utilisateur connecté et serveurs privés
 * qu'il a sauvegardés.
 */
router.post("/list", authenticate, async (req, res) => {
  const userId = req.user.uuid;

  const [publicServers, savedPublicRows, savedPrivateRows] = await Promise.all([
    db.PublicServer.findAll({
      include: [
        {
          model: db.ServerCategory,
          as: "category",
          attributes: ["id", "name"],
        },
      ],
      order: [["id", "ASC"]],
    }),
    db.SavedPublicServer.findAll({
      where: { userId },
      attributes: ["publicServerId"],
      raw: true,
    }),
    db.SavedPrivateServer.findAll({
      where: { userId },
      include: [
        {
          model: db.PrivateServer,
          as: "privateServer",
          attributes: ["id", "ip", "port"],
        },
      ],
    }),
  ]);

  return res.status(200).json({
    publicServers: publicServers.map((server) => ({
      id: server.id,
      name: server.name,
      description: server.description,
      ip: server.ip,
      port: server.port,
      profilePicturePath: server.profilePicturePath,
      category: server.category
        ? { id: server.category.id, name: server.category.name }
        : null,
    })),
    savedPublicServerIds: savedPublicRows.map((row) => row.publicServerId),
    savedPrivateServers: savedPrivateRows
      .filter((row) => row.privateServer)
      .map((row) => ({
        id: row.privateServer.id,
        ip: row.privateServer.ip,
        port: row.privateServer.port,
      })),
  });
});

// ---------------------------------------------------------------------------
// POST /api/v1/servers/private/add
// ---------------------------------------------------------------------------

// Colonne private_server.ip en VARCHAR(45) : au-delà, l'insertion échouerait.
const MAX_IP_LENGTH = 45;

// Nom d'hôte / domaine (RFC 1123) : labels alphanumériques et tirets,
// sans tiret en début/fin, 1 à 63 caractères par label, « localhost » inclus.
const HOSTNAME_LABEL = "[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?";
const HOSTNAME_PATTERN = new RegExp(`^${HOSTNAME_LABEL}(?:\\.${HOSTNAME_LABEL})*$`);

// Une chaîne uniquement composée de chiffres et de points est interprétée
// comme une tentative d'adresse IPv4 : elle doit alors être une IPv4 valide
// (sinon « 999.1.1.1 » passerait pour un nom d'hôte « valide »).
const DIGITS_AND_DOTS_PATTERN = /^[0-9.]+$/;

/** IPv4 stricte : 4 octets décimaux de 0 à 255, sans zéro initiel (« 010 » refusé). */
function isStrictIPv4(value) {
  const parts = value.split(".");
  if (parts.length !== 4) return false;
  return parts.every((part) => /^(0|[1-9][0-9]{0,2})$/.test(part) && Number(part) <= 255);
}

/**
 * Valide l'entrée { ip, port } d'un serveur privé.
 * Retourne { error: "<raison explicite>" } ou { ip, port }.
 */
function parsePrivateServerInput(body) {
  const { ip, port } = body ?? {};

  if (typeof ip !== "string" || ip.trim() === "") {
    return { error: "ip requis." };
  }

  const normalizedIp = ip.trim();

  if (normalizedIp.length > MAX_IP_LENGTH) {
    return { error: `ip invalide : ${MAX_IP_LENGTH} caractères maximum.` };
  }

  // net.isIP : 6 pour une IPv6 bien formée (0 sinon, y compris IPv4 malformée).
  const isValidIp =
    isStrictIPv4(normalizedIp) ||
    net.isIP(normalizedIp) === 6 ||
    (!DIGITS_AND_DOTS_PATTERN.test(normalizedIp) && HOSTNAME_PATTERN.test(normalizedIp));

  if (!isValidIp) {
    return { error: "ip invalide : adresse IPv4, IPv6 ou nom d'hôte attendu." };
  }

  if (port === undefined || port === null || port === "") {
    return { error: "port requis." };
  }

  if (typeof port !== "number" || !Number.isInteger(port)) {
    return { error: "port invalide : un entier est attendu." };
  }

  if (port < 1 || port > 65535) {
    return { error: "port invalide : doit être compris entre 1 et 65535." };
  }

  return { ip: normalizedIp, port };
}

/**
 * Ajoute un serveur privé : l'enregistre dans private_server (sans doublon)
 * puis l'associe à l'utilisateur connecté via saved_private_server.
 */
router.post("/private/add", authenticate, async (req, res) => {
  const parsed = parsePrivateServerInput(req.body);

  if (parsed.error) {
    return res.status(400).json({ status: 400, message: parsed.error });
  }

  const { ip, port } = parsed;

  const [privateServer] = await db.PrivateServer.findOrCreate({ where: { ip, port } });

  await db.SavedPrivateServer.findOrCreate({
    where: { userId: req.user.uuid, privateServerId: privateServer.id },
  });

  return res.status(201).json({
    id: privateServer.id,
    ip: privateServer.ip,
    port: privateServer.port,
  });
});

module.exports = router;
