#!/bin/sh
# Fill PORT in proxy snippets. default.conf is handled by the Nginx image.
set -eu
mkdir -p /etc/nginx/snippets
envsubst '${PORT}' < /etc/nginx/snippet-templates/proxy_to_backend.conf.template \
	>/etc/nginx/snippets/proxy_to_backend.conf
if [ -f /etc/nginx/snippet-templates/proxy_to_web.conf.template ]; then
	cp /etc/nginx/snippet-templates/proxy_to_web.conf.template \
		/etc/nginx/snippets/proxy_to_web.conf
fi
if [ -f /etc/nginx/snippet-templates/localhost_only.conf.template ]; then
	cp /etc/nginx/snippet-templates/localhost_only.conf.template \
		/etc/nginx/snippets/localhost_only.conf
fi
