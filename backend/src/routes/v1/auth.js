"use strict";

/**
 * Route d'authentification :
 *  - POST /api/v1/auth/login
 *  - POST /api/v1/auth/register
 */

const { body } = require('express-validator');
const bcrypt = require("bcryptjs");
const { randomUUID } = require("crypto");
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

  //
  //
  //
  //

  //api.post("/auth/login", body('userName'), body('password'), loginHandler);
  //api.post("/auth/register", body('userName'), body('pseudo'), body('password'), registerHandler);

  //pas de validator 
  api.post("/auth/login", loginHandler);
  api.post("/auth/register", registerHandler);

  async function loginHandler(req, res) {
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

    } catch (e) {
      console.error("[API V1] Erreur login :", e);

      return res.status(500).json({
        status: 500,
        message: "Erreur interne du serveur."
      });
    }
  }

  //
  //
  //
  //
  async function registerHandler(req, res) {
    try {
      const { userName, pseudo, password } = req.body;

      const user = await db.User.create({
        userName,
        pseudo,
        "password": bcrypt.hashSync(password, 10),
      });

      return res.status(201).json({
        "uuid": user.uuid,
        "userName": user.userName,
        "pseudo": user.pseudo,
        "profilePicturePath": user.profilePicturePath,
      })

    } catch (e) {
      console.error("Erreur register :", e);

      return res.status(500).json({
        error: e.message || String(e)
      });
    }
  }

};
