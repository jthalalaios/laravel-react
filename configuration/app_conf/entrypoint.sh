#!/bin/sh
set -e

APP_DIR="/var/www/html"

# attempt to make /tmp world-writable; only root can do this
if [ "$(id -u)" -eq 0 ]; then
  chmod 1777 /tmp
fi

# change ownership only if we are root (bind mounts may prevent it otherwise)
if [ "$(id -u)" -eq 0 ]; then
  chown -R www-data:www-data $APP_DIR/storage $APP_DIR/bootstrap/cache
  chmod -R 775 $APP_DIR/storage $APP_DIR/bootstrap/cache
  chmod -R 777 $APP_DIR/storage/framework/sessions
fi

mkdir -p $APP_DIR/storage/app/public
# ownership and permission tweaks only as root
if [ "$(id -u)" -eq 0 ]; then
  chown -R www-data:www-data $APP_DIR/storage/app/public
  chmod -R 775 $APP_DIR/storage/app/public
fi

# Wait until Composer vendor folder is ready
until php -r "require '$APP_DIR/vendor/autoload.php'; exit(0);" > /dev/null 2>&1; do
  echo "Vendor folder missing or database not ready..."
  if [ ! -f "$APP_DIR/vendor/autoload.php" ]; then
    echo "Installing composer dependencies..."
    if [ "${APP_ENV:-production}" != "production" ]; then
      # non-production environments need dev packages such as pail
      composer install --prefer-dist --optimize-autoloader
    else
      composer install --no-dev --prefer-dist --optimize-autoloader
    fi
  fi
  sleep 3
done

cd $APP_DIR

# now regenerate the caches we actually want for production
echo "Caching config and routes..."
php artisan config:cache || true
php artisan route:cache || true
php artisan view:cache || true

# run migrations and seeders only if database hasn't yet been initialised
# (persistent Postgres volume survives compose down/up)
echo "Checking database initialization..."
if ! php -r "require '$APP_DIR/vendor/autoload.php'; \
    \$app=require '$APP_DIR/bootstrap/app.php'; \
    \$kernel=\$app->make(Illuminate\\Contracts\\Console\\Kernel::class); \
    \$kernel->bootstrap(); \
    echo Illuminate\\Support\\Facades\\Schema::hasTable('migrations') ? '1' : '0';" | grep -q 1; then
  echo "Database empty, running initial migrations and seeders..."
  php artisan migrate --force || true
  php artisan db:seed --force || true

  # Fix permissions on files written by the seeder so nginx can serve them
  if [ "$(id -u)" -eq 0 ]; then
    find "$APP_DIR/storage/app/public" -type f -exec chmod 644 {} \;
    find "$APP_DIR/storage/app/public" -type d -exec chmod 755 {} \;
    chown -R www-data:www-data "$APP_DIR/storage/app/public"
  fi
else
  echo "Database already initialized; skipping migrate/seed."
fi

echo "Ensuring storage symlink..."
# Remove public/storage if it is a plain directory (committed placeholder) so artisan can create the real symlink
if [ -d "$APP_DIR/public/storage" ] && [ ! -L "$APP_DIR/public/storage" ]; then
  rm -rf "$APP_DIR/public/storage"
fi
php artisan storage:link || true

echo "Starting Laravel queue worker..."
php artisan queue:work --sleep=3 --tries=3 &

echo "Starting PHP-FPM..."
exec php-fpm -F