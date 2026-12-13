# Public entry image. Config lives in infrastructure/nginx.
FROM nginx:1.31.11-alpine
COPY infrastructure/nginx/default.conf /etc/nginx/conf.d/default.conf
COPY infrastructure/nginx/proxy_to_backend.conf /etc/nginx/snippets/proxy_to_backend.conf
