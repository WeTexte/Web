# WeText_leger
Une application de discutions pour les entreprises et particulier tout en contrôlant vos données (projet).
 

## Configuration de la base de données (.env)

La connexion MariaDB dépend de l'environnement (**dev** ou **prod**) et se configure via un fichier `.env` à la racine du dépôt (jamais committé — voir `.env.template`) :

```bash
cp .env.template .env   # puis adapter les valeurs
```

## Configuration de la base de données (.env)

La connexion MariaDB dépend de l'environnement (**dev** ou **prod**) et se configure via un fichier `.env` à la racine du dépôt (jamais committé — voir `.env.template`) :

```bash
cp .env.template .env   # puis adapter les valeurs
```

Variables : `NODE_ENV` (`development` | `production`), `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`.

- **Développement** : `docker-compose.yml` interpole ces variables pour le backend *et* le service `db` (défauts si le `.env` est absent : hôte `db`, `wetext`/`azerty`/`wetext`).
- **Production** : `docker-compose-prod.yml` injecte le `.env` du serveur dans le conteneur (`env_file`) ; les clés RS256 persistent via le volume `wetext_jwt_keys`.
- Sans `.env`, l'application utilise les profils de secours de `backend/sequelize/config.js` (les anciennes valeurs de `config.json`).

`backend/sequelize/config.js` est **partagé** entre l'application Express et sequelize-cli (migrations, seeders) : les deux lisent le même `.env`. Les variables déjà présentes dans l'environnement du processus (Docker) priment sur le fichier.
