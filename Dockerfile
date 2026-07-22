# syntax=docker/dockerfile:1

# Build the Next.js client independently so the final image contains only its
# compiled output and runtime dependencies.
FROM node:22-bookworm-slim AS frontend-build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# Install Laravel's production dependencies in a separate, cacheable stage.
FROM composer:2 AS backend-vendor
WORKDIR /app/backend
COPY backend/composer.json backend/composer.lock ./
# `artisan` is copied in the final stage, so Laravel's Composer discovery
# script must run there rather than while this dependency layer is built.
RUN composer install --no-dev --no-scripts --no-interaction --no-progress --prefer-dist --optimize-autoloader

# One container runs the Next.js web client (port 3000) and the Laravel API
# (port 8000). SQLite is used by default so no additional database container
# is required; mount /var/lib/vulnhat to retain data between runs. Keeping the
# database outside the application directory avoids hiding migrations/seeders.
FROM php:8.5-cli-bookworm
WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends supervisor libsqlite3-dev \
    && docker-php-ext-install pdo_sqlite \
    && rm -rf /var/lib/apt/lists/*

# Next.js is started directly with Node, so npm is not needed at runtime.
COPY --from=frontend-build /usr/local/bin/node /usr/local/bin/node
COPY --from=backend-vendor /app/backend/vendor /app/backend/vendor
COPY backend/ /app/backend/
COPY --from=frontend-build /app/frontend/.next /app/frontend/.next
COPY --from=frontend-build /app/frontend/node_modules /app/frontend/node_modules
COPY --from=frontend-build /app/frontend/public /app/frontend/public
COPY --from=frontend-build /app/frontend/package.json /app/frontend/package.json

RUN php /app/backend/artisan package:discover --ansi \
    && mkdir -p /var/lib/vulnhat \
    && touch /var/lib/vulnhat/database.sqlite \
    && chown -R www-data:www-data /app/backend/storage /app/backend/bootstrap/cache /var/lib/vulnhat

ENV APP_ENV=production \
    APP_DEBUG=false \
    APP_KEY=base64:vEQ4oUJtN1Jso5QLj0H6jYf2oYzxz3HUY89yH9t8CFs= \
    DB_CONNECTION=sqlite \
    DB_DATABASE=/var/lib/vulnhat/database.sqlite \
    CACHE_STORE=file \
    SESSION_DRIVER=file \
    QUEUE_CONNECTION=sync

RUN printf '%s\n' \
    '[supervisord]' \
    'nodaemon=true' \
    '' \
    '[program:api]' \
    'directory=/app/backend' \
    'command=/bin/sh -c "php artisan migrate --force && php artisan serve --host=0.0.0.0 --port=8000"' \
    'autorestart=true' \
    'priority=10' \
    '' \
    '[program:frontend]' \
    'directory=/app/frontend' \
    'command=/usr/local/bin/node node_modules/next/dist/bin/next start --hostname 0.0.0.0 --port 3000' \
    'autorestart=true' \
    'priority=20' \
    > /etc/supervisor/conf.d/app.conf

EXPOSE 3000 8000
VOLUME ["/var/lib/vulnhat"]
CMD ["/usr/bin/supervisord", "-c", "/etc/supervisor/supervisord.conf"]
