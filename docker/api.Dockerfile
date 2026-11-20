FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/package.json
RUN npm ci --workspace @stockflow/api --include-workspace-root
COPY apps/api apps/api
RUN npm run build --workspace @stockflow/api

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/package.json
RUN npm ci --workspace @stockflow/api --include-workspace-root --omit=dev && npm cache clean --force
COPY --from=build /app/apps/api/dist apps/api/dist
COPY database database
USER node
EXPOSE 4000
CMD ["sh", "-c", "node apps/api/dist/scripts/migrate.js && node apps/api/dist/scripts/ensure-admin.js && node apps/api/dist/index.js"]
