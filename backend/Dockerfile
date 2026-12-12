FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY backend/package.json ./backend/
COPY frontend/package.json ./frontend/
RUN npm ci --workspace backend --include-workspace-root=false
COPY backend/tsconfig.json ./backend/
COPY backend/src ./backend/src
RUN npm run build --workspace backend \
    && cp backend/src/*.sql backend/dist/ \
    && cp -r backend/src/migrations backend/dist/

FROM node:24-bookworm-slim AS runtime
WORKDIR /app
COPY package.json package-lock.json ./
COPY backend/package.json ./backend/
COPY frontend/package.json ./frontend/
RUN npm ci --omit=dev --workspace backend --include-workspace-root=false \
    && npm cache clean --force
COPY --from=build /app/backend/dist ./backend/dist
WORKDIR /app/backend
ENV NODE_ENV=production \
    PORT=3000
EXPOSE 3000
USER node
CMD ["sh", "-c", "node dist/migrate.js && exec node dist/main.js"]
