"use strict";

/**
 * Configurations de base de données par environnement (NODE_ENV).
 *
 * Utilisée À LA FOIS par :
 *  - l'application Express (backend/src/models/index.js),
 *  - sequelize-cli, pour les migrations et seeders (backend/.sequelizerc).
 *
 * Chaque profil Ci-dessous sert de valeur de SECOURS ; les variables
 * d'environnement DB_HOST, DB_PORT, DB_NAME, DB_USER et DB_PASSWORD priment
 * dessus quand elles sont définies. C'est elles qui font basculer la
 * connexion entre développement et production.
 *
 * Ordre de précédence (du plus fort au plus faible) :
 *  1. variables déjà présentes dans l'environnement du processus
 *     (injectées par docker compose : env_file / environment) ;
 *  2. fichier .env à la racine du dépôt (chargé ici s'il existe — usage
 *     hors conteneur ; en Docker ce chemin n'existe pas) ;
 *  3. profil de secours ci-dessous, sélectionné par NODE_ENV.
 *
 * process.loadEnvFile n'écrase JAMAIS une variable déjà définie : l'ordre
 * ci-dessus est garanti par là.
 */

const path = require("path");

// .env hors conteneur uniquement (racine du dépôt : ../../ par rapport à
// backend/sequelize/). Silencieux s'il n'existe pas.
try {
  process.loadEnvFile(path.resolve(__dirname, "..", "..", ".env"));
} catch {
  // Pas de .env : on utilise l'environnement du processus et les profils ci-dessous.
}

/** Surcharge un profil avec les variables DB_* présentes dans l'environnement. */
function withEnvOverrides(profile) {
  return {
    ...profile,
    host: process.env.DB_HOST ?? profile.host,
    port: Number(process.env.DB_PORT ?? profile.port ?? 3306),
    database: process.env.DB_NAME ?? profile.database,
    username: process.env.DB_USER ?? profile.username,
    password: process.env.DB_PASSWORD ?? profile.password,
  };
}

module.exports = {
  // Développement : stack docker-compose.yml (le service MariaDB s'appelle « db »).
  development: withEnvOverrides({
    username: "wetext",
    password: "azerty",
    database: "wetext",
    host: "db",
    dialect: "mariadb",
  }),

  test: withEnvOverrides({
    username: "root",
    password: null,
    database: "database_test",
    host: "127.0.0.1",
    dialect: "mysql",
  }),

  // Production : hôte MariaDB réel, à définir via le .env du serveur
  // (docker-compose-prod.yml injecte ce fichier dans le conteneur via env_file).
  production: withEnvOverrides({
    username: "wetext",
    password: "azerty",
    database: "wetext",
    host: "172.16.195.254",
    dialect: "mariadb",
  }),
};
