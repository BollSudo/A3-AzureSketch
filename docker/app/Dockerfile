FROM php:8.3-apache

WORKDIR /var/www/html

# Change le nom du serveur en localhost
RUN echo "ServerName localhost-dev" | tee -a /etc/apache2/apache2.conf

#Modification de la timezone
ENV TZ=Europe/Paris

# Utilitaire pour installer des extensions facilement
COPY --from=mlocati/php-extension-installer /usr/bin/install-php-extensions /usr/local/bin/

# Installer les dépendances système
RUN apt-get update \
 && apt-get install -y --no-install-recommends gettext-base libpq-dev tzdata \
 && install-php-extensions pdo_pgsql pgsql intl xdebug @composer \
 && apt-get clean && rm -rf /var/lib/apt/lists/*

# Ajouter le fichier de configuration PHP "override"
COPY docker/app/php-override.ini /tmp/99-override.ini.templat

# Modification de la timezone PHP
RUN echo "date.timezone = Europe/Paris" > $PHP_INI_DIR/conf.d/timezone.ini

# Ajout de l'entrypoint
COPY docker/app/entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

# Ajout repertoire uploads
RUN mkdir -p ./uploads
RUN mkdir -p ./public/img/utilisateurs/uploads

# Permissions pour Apache
RUN chown -R 1000:www-data .
RUN chmod -R 775 .
RUN chmod -R g+w ./uploads/
RUN chmod -R g+w ./public/img/utilisateurs/uploads/

# Définition de l'entrypoint et du cmd
ENTRYPOINT ["/entrypoint.sh"]
CMD ["apache2-foreground"]