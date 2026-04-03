#!/bin/sh

# Appliquer les templates de configuration avec les variables d'environnement
envsubst < /tmp/99-override.ini.template > /usr/local/etc/php/conf.d/99-override.ini

# Rechargement de la configuration apache
a2enmod rewrite

# Lancement du CMD
exec "$@"
