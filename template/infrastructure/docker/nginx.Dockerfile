# Public entry image. Builds the Next.js export, then serves it.
# PORT is substituted at container start from Compose.
# Node tag must match infrastructure/docker/node.Dockerfile.
FROM node:22.24.0-bookworm AS web
WORKDIR /src
COPY package.json package-lock.json VERSION README.md ./
COPY apps/web/package.json apps/web/package.json
COPY packages/ui/package.json packages/ui/package.json
RUN npm ci
COPY packages/ui packages/ui
COPY apps/web apps/web
RUN npm run build -w web

FROM nginx:1.31.11-alpine
RUN rm -rf /usr/share/nginx/html/*
COPY --from=web /src/apps/web/out /usr/share/nginx/html
COPY infrastructure/nginx/default.conf /etc/nginx/templates/default.conf.template
COPY infrastructure/nginx/proxy_to_backend.conf /etc/nginx/snippet-templates/proxy_to_backend.conf.template
COPY infrastructure/nginx/localhost_only.conf /etc/nginx/snippet-templates/localhost_only.conf.template
COPY infrastructure/docker/nginx-envsubst.sh /docker-entrypoint.d/00-envsubst-snippets.sh
RUN chmod +x /docker-entrypoint.d/00-envsubst-snippets.sh
