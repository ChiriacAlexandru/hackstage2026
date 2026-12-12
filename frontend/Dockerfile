FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY backend/package.json ./backend/
COPY frontend/package.json ./frontend/
RUN npm ci --workspace frontend --include-workspace-root=false
COPY frontend ./frontend
ARG VITE_APP_NAME=Marketplace
ENV VITE_APP_NAME=${VITE_APP_NAME} \
    VITE_API_BASE_URL=/api \
    VITE_AUTH_API_URL=/api \
    VITE_ROUTER=browser
RUN npm run build --workspace frontend

FROM nginx:stable-alpine
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/frontend/dist/ /usr/share/nginx/html/
EXPOSE 80
