FROM nginx:stable-alpine

# Serve only the static browser application. The optional FastAPI coach is
# intentionally separate and is not required for the core app.
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html styles.css app.js core.js coach-config.js /usr/share/nginx/html/

EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1
