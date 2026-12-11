"use strict";

/**
 * Route d'authentification
 * POST /api/v1/auth/login
 */

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../../models");
const { getPrivateKey } = require("../../utils/keys");

const JWT_ALGORITHM = "RS256";
const JWT_EXPIRES_IN = "24h";

/**
 * Vérification sécurisée du mot de passe.
 */
async function passwordMatches(password, hash) {
  try {
    return await bcrypt.compare(password, hash);
  } catch (error) {
    return false;
  }
}

module.exports = (api) => {

  api.post("/auth/login", async (req, res) => {
    try {
      const { userName, password } = req.body ?? {};

      if (
        typeof userName !== "string" ||
        userName.trim() === "" ||
        typeof password !== "string" ||
        password === ""
      ) {
        return res.status(400).json({
          status: 400,
          message: "userName et password sont requis."
        });
      }

      const user = await db.User.findOne({
        where: {
          userName: userName.trim()
        }
      });

      const credentialsAreValid = user
        ? await passwordMatches(password, user.password)
        : false;

      if (!credentialsAreValid) {
        return res.status(401).json({
          status: 401,
          message: "Identifiants invalides."
        });
      }

      const token = jwt.sign(
        {
          uuid: user.uuid,
          userName: user.userName,
          pseudo: user.pseudo,
          profilePicturePath: user.profilePicturePath,
        },
        getPrivateKey(),
        {
          algorithm: JWT_ALGORITHM,
          expiresIn: JWT_EXPIRES_IN
        }
      );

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

    } catch (error) {
      console.error("[API V1] Erreur login :", error);

      return res.status(500).json({
        status: 500,
        message: "Erreur interne du serveur."
      });
    }
  });

};
