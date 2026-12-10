"use strict";

/**
 * Application Express du Serveur Web WeText.
 */

const express = require("express");

const authRoutes = require("./routes/auth");
const serverRoutes = require("./routes/servers");

const app = express();

app.use(express.json());

// Sonde de vérification existante
app.get("/api", (req, res) => {
  res.send("nice!");
});

// API versionnée
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/servers", serverRoutes);

// 404
app.use((req, res) => {
  res.status(404).json({ status: 404, message: "Ressource introuvable." });
});

// Gestion centralisée des erreurs (Express 5 y transmet les rejets async)
// eslint-disable-next-line no-unused-vars
app.use((error, req, res, next) => {
  console.error(error);
  if (res.headersSent) {
    return next(error);
  }
  return res.status(500).json({ status: 500, message: "Erreur interne du serveur." });
});

module.exports = app;
