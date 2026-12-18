"use strict";

/**
 * Application Express du Serveur Web WeText.
 */

const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const api = Object.fromEntries(["v1"].map(version => [version, express()]));

app.use(express.json());

// Sonde de vérification existante
app.get("/api", (req, res) => {
  res.send("RTFM !");
});

// Déclaration des API
for (const [version, e] of Object.entries(api)) {
  e.use(express.json());
  e.use(express.urlencoded({ extended: true }));

  // Chargement des routes
  const routesPath = path.join(__dirname, "routes", version);

  for (const file of fs.readdirSync(routesPath)) {
    if (file.endsWith(".js")) {
      require(`./routes/${version}/${file}`)(e);
    }
  }
  // Montage de l'API
  app.use(`/api/${version}`, e);
}

// Client Web buildé : Docker/Dockerfile copie frontend/dist dans ./public en
// production. Sert les fichiers statiques puis retombe sur index.html pour
// les navigations SPA (vue-router en mode history), hors /api.
// Absent en développement (le frontend Vite tourne séparément sur le 5173).
const publicDir = path.join(__dirname, "..", "public");
if (fs.existsSync(publicDir)) {
  app.use(express.static(publicDir));
  app.use((req, res, next) => {
    if (req.method === "GET" && !req.path.startsWith("/api") && req.accepts("html")) {
      return res.sendFile(path.join(publicDir, "index.html"));
    }
    return next();
  });
}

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
