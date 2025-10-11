#!/bin/sh
set -e  # stoppe à la première erreur

echo "⏳ Préparation pour le déploiement..."

# Préparer SSH
mkdir -p ~/.ssh
echo "$SSH_PK" | base64 -d > ~/.ssh/id_rsa && chmod 600 ~/.ssh/id_rsa
ssh-keyscan -p "$DEPLOY_PORT" "$DEPLOY_HOST" >> ~/.ssh/known_hosts && chmod 644 ~/.ssh/known_hosts

# Vérifier la connexion
ssh -p "$DEPLOY_PORT" "$DEPLOY_USER@$DEPLOY_HOST" "echo '✅ Connexion SSH établie.'"

# Vérifier lock file
if ssh -p "$DEPLOY_PORT" "$DEPLOY_USER@$DEPLOY_HOST" "[ -f $DEPLOY_TARGET/deploy.lock ]"; then
  echo "❌ Le déploiement est verrouillé."
  exit 1
else
  echo "⏳ Aucun verrouillage de déploiement trouvé, verrouillage."
  ssh -p "$DEPLOY_PORT" "$DEPLOY_USER@$DEPLOY_HOST" "mkdir -p $DEPLOY_TARGET/.dep && touch $DEPLOY_TARGET/deploy.lock"
fi

echo "✅ Préparation pour le déploiement effectuée."