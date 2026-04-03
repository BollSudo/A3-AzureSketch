#!/bin/sh
set -e  # stoppe à la première erreur

# Remove the deployment directory after deployment
ssh $DEPLOY_USER@$DEPLOY_HOST -p $DEPLOY_PORT "rm -rf $DEPLOY_TARGET/.dep $DEPLOY_TARGET/deploy.lock && echo '🗑️ Déploiement nettoyé.'"