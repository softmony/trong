#!/bin/sh
# Fill PORT in the proxy snippet. default.conf is handled by the Nginx image.
set -eu
mkdir -p /etc/nginx/snippets
envsubst '${PORT}' < /etc/nginx/snippet-templates/proxy_to_backend.conf.template \
	>/etc/nginx/snippets/proxy_to_backend.conf
