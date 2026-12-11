# ---- Build du Client Web (Vue 3 + Vite) ------------------------------------
FROM node:22-alpine AS frontend-build

WORKDIR /frontend

COPY frontend/package*.json ./

RUN npm ci

COPY frontend/ ./

RUN npm run build

# ---- Serveur Web (Node.js + Express + Sequelize) ----------------------------
FROM node:22-alpine AS production

WORKDIR /app

# package.json / package-lock.json sont à la racine de backend/
COPY backend/package*.json ./

RUN npm ci --omit=dev

# index.js et src/ (routes, modèles, middlewares, utils, migrations, seeders)
COPY backend/index.js ./
COPY backend/src/ ./src/

# Script de régénération manuelle des clés RSA (npm run generate-keys)
COPY backend/scripts/ ./scripts/

# Config sequelize-cli lue par src/models/index.js (../../sequelize/config.json)
COPY backend/sequelize/ ./sequelize/

COPY --from=frontend-build /frontend/dist ./public

ENV NODE_ENV=production
ENV PORT=3000
# Clés RS256 : volume persistant « wetext_jwt_keys » monté sur /app/keys
# dans docker-compose-prod.yml ; générées automatiquement au premier démarrage.
ENV JWT_KEYS_DIR=/app/keys

EXPOSE 3000

CMD ["npm", "start"]
