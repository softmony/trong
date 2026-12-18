# Public entry image. Config lives in infrastructure/nginx.
# PORT is substituted at container start from Compose.
FROM nginx:1.31.11-alpine
COPY infrastructure/nginx/default.conf /etc/nginx/templates/default.conf.template
COPY infrastructure/nginx/proxy_to_backend.conf /etc/nginx/snippet-templates/proxy_to_backend.conf.template
COPY infrastructure/docker/nginx-envsubst.sh /docker-entrypoint.d/00-envsubst-snippets.sh
RUN chmod +x /docker-entrypoint.d/00-envsubst-snippets.sh
