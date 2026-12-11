"use strict";

/**
 * Route d'authentification : POST /api/v1/auth/login
 */

const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../models");
const { getPrivateKey } = require("../utils/keys");

const router = express.Router();

const JWT_ALGORITHM = "RS256";
const JWT_EXPIRES_IN = "24h";

/** bcrypt.compare ne doit jamais faire planter la requête (hash malformé en base). */
async function passwordMatches(password, hash) {
  try {
    return await bcrypt.compare(password, hash);
  } catch (error) {
    return false;
  }
}

router.post("/login", async (req, res) => {
  const { userName, password } = req.body ?? {};

  if (
    typeof userName !== "string" ||
    userName.trim() === "" ||
    typeof password !== "string" ||
    password === ""
  ) {
    return res.status(400).json({ status: 400, message: "userName et password sont requis." });
  }

  const user = await db.User.findOne({ where: { userName: userName.trim() } });
  const credentialsAreValid = user ? await passwordMatches(password, user.password) : false;

  if (!credentialsAreValid) {
    return res.status(401).json({ status: 401, message: "Identifiants invalides." });
  }

  // Payload exact du JWT (les claims iat/exp sont ajoutés par jsonwebtoken).
  const token = jwt.sign(
    {
      uuid: user.uuid,
      userName: user.userName,
      pseudo: user.pseudo,
      profilePicturePath: user.profilePicturePath,
    },
    getPrivateKey(),
    { algorithm: JWT_ALGORITHM, expiresIn: JWT_EXPIRES_IN }
  );

  // Cookie volontairement SANS HttpOnly : le client Vue.js doit pouvoir le lire
  // pour le relayer en « Authorization: Bearer » aux nœuds de messagerie.
  res.cookie("jwt", token, {
    path: "/",
    sameSite: "lax",
    httpOnly: false,
  });

  return res.status(200).json({
    user: {
      uuid: user.uuid,
      userName: user.userName,
      pseudo: user.pseudo,
      profilePicturePath: user.profilePicturePath,
    },
  });
});

module.exports = router;
