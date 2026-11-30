FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/web apps/web
RUN npm ci --workspace @stockflow/web --include-workspace-root
ARG NUXT_PUBLIC_API_BASE=http://localhost:4000
ENV NUXT_PUBLIC_API_BASE=$NUXT_PUBLIC_API_BASE
RUN npm run generate --workspace @stockflow/web

FROM nginx:1.27-alpine
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/apps/web/.output/public /usr/share/nginx/html
EXPOSE 80
