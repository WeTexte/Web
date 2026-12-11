"use strict";

/**
 * Middleware d'authentification : lit le cookie « jwt », en vérifie la
 * signature RS256 avec la clé publique (public_key.pem) et l'expiration,
 * puis attache l'identité du requester à req.user.
 *
 * Répond 401 si le cookie est absent, malformé, expiré ou falsifié.
 */

const jwt = require("jsonwebtoken");
const { getPublicKey } = require("../utils/keys");
const { getCookie } = require("../utils/cookies");

function authenticate(req, res, next) {
  const token = getCookie(req, "jwt");

  if (!token) {
    return res.status(401).json({ status: 401, message: "Authentification requise." });
  }

  try {
    const payload = jwt.verify(token, getPublicKey(), { algorithms: ["RS256"] });
    req.user = {
      uuid: payload.uuid,
      userName: payload.userName,
      pseudo: payload.pseudo,
      profilePicturePath: payload.profilePicturePath,
    };
    return next();
  } catch (error) {
    return res.status(401).json({ status: 401, message: "Session invalide ou expirée." });
  }
}

module.exports = authenticate;
