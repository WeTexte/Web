FROM node:22-alpine AS frontend-build

WORKDIR /frontend

COPY frontend/package*.json ./

RUN npm ci

COPY frontend/ ./

RUN npm run build

FROM node:22-alpine AS production

WORKDIR /app

COPY backend/src/package*.json ./

RUN npm ci --omit=dev

COPY backend/src/ ./

COPY --from=frontend-build /frontend/dist ./public

COPY backend/sequelize ./sequelize

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

CMD ["npm", "start"]
