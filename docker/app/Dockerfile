FROM php:8.3-apache

WORKDIR /var/www/html

# Utilitaire pour installer des extensions facilement
COPY --from=mlocati/php-extension-installer /usr/bin/install-php-extensions /usr/local/bin/

# Installer les dépendances système
RUN apt-get update \
 && apt-get install -y --no-install-recommends gettext-base libpq-dev \
 && install-php-extensions pdo_pgsql pgsql intl xdebug @composer \
 && apt-get clean && rm -rf /var/lib/apt/lists/*

# Ajouter le fichier de configuration PHP "override"
COPY docker/app/php-override.ini /tmp/99-override.ini.template

# Ajout de l'entrypoint
COPY docker/app/entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

# Permissions pour Apache
RUN chown -R 1000:www-data .
RUN chmod -R 775 .
RUN chmod -R g+w ./uploads/

# Définition de l'entrypoint et du cmd
ENTRYPOINT ["/entrypoint.sh"]
CMD ["apache2-foreground"]