FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY backend/package.json ./backend/
COPY frontend/package.json ./frontend/
# TypeScript resolves the shared API type from the backend schema and its Zod dependency.
RUN npm ci --workspace frontend --workspace backend --include-workspace-root=false
COPY frontend ./frontend
COPY backend/src/ai-studio/schemas/advertisement-script.schema.ts ./backend/src/ai-studio/schemas/
ARG VITE_APP_NAME=Marketplace
ARG VITE_API_BASE_URL=https://be.hackstage.contiq.ro/api
ENV VITE_APP_NAME=${VITE_APP_NAME} \
    VITE_API_BASE_URL=${VITE_API_BASE_URL} \
    VITE_ROUTER=browser
RUN npm run build --workspace frontend

FROM nginx:stable-alpine AS web
COPY --from=build /app/frontend/dist/ /usr/share/nginx/html/
EXPOSE 80

FROM web AS compose
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf

FROM web AS standalone
COPY docker/nginx-standalone.conf /etc/nginx/conf.d/default.conf
