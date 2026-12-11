"use strict";

/**
 * Routes des serveurs :
 *  - POST /api/v1/servers/list
 *  - POST /api/v1/servers/private/add
 */

const net = require("net");
const db = require("../../models");
const authenticate = require("../../middlewares/authenticate");

module.exports = (api) => {

  /**
   * Annuaire des serveurs publics et privés sauvegardés.
   */
  api.post("/servers/list", authenticate, async (req, res) => {
    try {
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
            ? {
              id: server.category.id,
              name: server.category.name,
            }
            : null,
        })),

        savedPublicServerIds: savedPublicRows.map(
          (row) => row.publicServerId
        ),

        savedPrivateServers: savedPrivateRows
          .filter((row) => row.privateServer)
          .map((row) => ({
            id: row.privateServer.id,
            ip: row.privateServer.ip,
            port: row.privateServer.port,
          })),
      });

    } catch (error) {
      console.error("[API V1] Erreur servers/list :", error);

      return res.status(500).json({
        status: 500,
        message: "Erreur interne du serveur.",
      });
    }
  });

  // -------------------------------------------------------------------------
  // POST /api/v1/servers/private/add
  // -------------------------------------------------------------------------

  const MAX_IP_LENGTH = 45;

  const HOSTNAME_LABEL =
    "[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?";

  const HOSTNAME_PATTERN = new RegExp(
    `^${HOSTNAME_LABEL}(?:\\.${HOSTNAME_LABEL})*$`
  );

  const DIGITS_AND_DOTS_PATTERN = /^[0-9.]+$/;

  /**
   * IPv4 stricte.
   */
  function isStrictIPv4(value) {
    const parts = value.split(".");

    if (parts.length !== 4) return false;

    return parts.every(
      (part) =>
        /^(0|[1-9][0-9]{0,2})$/.test(part) &&
        Number(part) <= 255
    );
  }

  /**
   * Validation de { ip, port }.
   */
  function parsePrivateServerInput(body) {
    const { ip, port } = body ?? {};

    if (typeof ip !== "string" || ip.trim() === "") {
      return { error: "ip requis." };
    }

    const normalizedIp = ip.trim();

    if (normalizedIp.length > MAX_IP_LENGTH) {
      return {
        error: `ip invalide : ${MAX_IP_LENGTH} caractères maximum.`,
      };
    }

    const isValidIp =
      isStrictIPv4(normalizedIp) ||
      net.isIP(normalizedIp) === 6 ||
      (
        !DIGITS_AND_DOTS_PATTERN.test(normalizedIp) &&
        HOSTNAME_PATTERN.test(normalizedIp)
      );

    if (!isValidIp) {
      return {
        error: "ip invalide : adresse IPv4, IPv6 ou nom d'hôte attendu.",
      };
    }

    if (port === undefined || port === null || port === "") {
      return { error: "port requis." };
    }

    if (typeof port !== "number" || !Number.isInteger(port)) {
      return {
        error: "port invalide : un entier est attendu.",
      };
    }

    if (port < 1 || port > 65535) {
      return {
        error: "port invalide : doit être compris entre 1 et 65535.",
      };
    }

    return { ip: normalizedIp, port };
  }

  /**
   * Ajoute un serveur privé.
   */
  api.post("/servers/private/add", authenticate, async (req, res) => {
    try {
      const parsed = parsePrivateServerInput(req.body);

      if (parsed.error) {
        return res.status(400).json({
          status: 400,
          message: parsed.error,
        });
      }

      const { ip, port } = parsed;

      const [privateServer] = await db.PrivateServer.findOrCreate({
        where: { ip, port },
      });

      await db.SavedPrivateServer.findOrCreate({
        where: {
          userId: req.user.uuid,
          privateServerId: privateServer.id,
        },
      });

      return res.status(201).json({
        id: privateServer.id,
        ip: privateServer.ip,
        port: privateServer.port,
      });

    } catch (error) {
      console.error("[API V1] Erreur servers/private/add :", error);

      return res.status(500).json({
        status: 500,
        message: "Erreur interne du serveur.",
      });
    }
  });

};
