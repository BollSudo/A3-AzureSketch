# Vérification de l'existence de fichiers .env et les inclure
ENV_FILES := $(wildcard .env .env.local .env.dev .env.dev.local .env.prod .env.prod.local .env.test .env.test.local)

ifeq ($(strip $(ENV_FILES)),)
$(error "Aucun fichier d'environnement Symfony trouvé.")
endif

ifneq ("$(wildcard .env)","")
include .env
endif

ifeq ($(filter-out dev prod test,$(APP_ENV)), $(APP_ENV))
$(error "La variable APP_ENV doit être définie à 'dev', 'prod' ou 'test'.")
endif

ENV_SPECIFIC := .env.$(APP_ENV)
ENV_LOCAL_SPECIFIC := .env.$(APP_ENV).local

ifneq ("$(wildcard $(ENV_SPECIFIC))","")
include $(ENV_SPECIFIC)
endif

ifneq ("$(wildcard $(ENV_LOCAL_SPECIFIC))","")
include $(ENV_LOCAL_SPECIFIC)
endif

# Variables de couleur
RESET=\033[0m
BOLD=\033[1m
GREEN=\033[32m
YELLOW=\033[33m
BLUE=\033[34m
CYAN=\033[36m
RED=\033[31m

# Variables de configuration
DOCKER_COMPOSE=$(shell which docker > /dev/null && echo "docker compose" || echo "docker-compose")
DOCKER_COMPOSE_FILE=docker-compose.yml

.PHONY: help up restart down status ps logs logs-% build clean top top-watch bash-% update gen-migration migrate migrate-% translate-% routes test create-%

help: ## 📖 Affiche cette aide
	@echo "$(BOLD)🚀 Commandes disponibles :$(RESET)"
	@grep -E '^[a-zA-Z_-]+:.*?##' Makefile | \
		awk 'BEGIN {FS = ":.*?## "}; {printf "  $(CYAN)%-15s$(RESET) %s\n", $$1, $$2}'
	@echo "$(BOLD)📜 Commandes dynamiques :$(RESET)"
	@grep -E '^[a-zA-Z]+-%:.*?##' Makefile | \
		awk 'BEGIN {FS = ":.*?## "}; {printf "  $(CYAN)%-15s$(RESET) %s\n", $$1, $$2}'

up: ## 🟢 Démarre les services
	@echo "$(GREEN)🔼 Démarrage des services...$(RESET)"
	@$(DOCKER_COMPOSE) -f $(DOCKER_COMPOSE_FILE) up -d --remove-orphans

restart: ## 🔁 Redémarre les services
	@echo "$(YELLOW)♻️  Redémarrage des services...$(RESET)"
	@$(DOCKER_COMPOSE) -f $(DOCKER_COMPOSE_FILE) restart

down: ## 🔴 Arrête les services
	@echo "$(RED)🔻 Arrêt des services...$(RESET)"
	@$(DOCKER_COMPOSE) -f $(DOCKER_COMPOSE_FILE) down

status: ## 📊 Affiche le statut détaillé des services (état + santé)
	@echo "$(BLUE)🔍 Vérification de l'état des services...$(RESET)"
	@for container in $$($(DOCKER_COMPOSE) -f $(DOCKER_COMPOSE_FILE) ps -q); do \
		name=$$(docker inspect -f '{{.Name}}' $$container | sed 's|/||'); \
		state=$$(docker inspect -f '{{.State.Status}}' $$container); \
		health=$$(docker inspect -f '{{if .State.Health}}{{.State.Health.Status}}{{else}}-{{end}}' $$container); \
		status_str=""; \
		case $$state in \
			running)    status_str="$(GREEN)🟢 RUNNING$(RESET)";; \
			exited)     status_str="$(RED)🔴 EXITED$(RESET)";; \
			created)    status_str="$(YELLOW)🟡 CREATED$(RESET)";; \
			restarting) status_str="$(YELLOW)♻️  RESTARTING$(RESET)";; \
			paused)     status_str="$(CYAN)⏸️  PAUSED$(RESET)";; \
			*)          status_str="$(RED)❓ UNKNOWN$(RESET)";; \
		esac; \
		health_str=""; \
		case $$health in \
			healthy)   health_str="$(GREEN)❤️ HEALTHY$(RESET)";; \
			unhealthy) health_str="$(RED)💔 UNHEALTHY$(RESET)";; \
			starting)  health_str="$(YELLOW)⏳ STARTING$(RESET)";; \
			-)         health_str="$(CYAN)-$(RESET)";; \
			*)         health_str="$(RED)?$(RESET)";; \
		esac; \
		echo "$(BOLD)$$name$(RESET) => $$status_str | $$health_str"; \
	done

ps: ## 📦 Liste les conteneurs démarrés
	@echo "$(BLUE)📦 Conteneurs en cours d'exécution :$(RESET)"
	@$(DOCKER_COMPOSE) -f $(DOCKER_COMPOSE_FILE) ps

logs: ## 📜 Affiche les logs de tous les services
	@echo "$(CYAN)🪵 Logs de tous les services :$(RESET)"
	@$(DOCKER_COMPOSE) -f $(DOCKER_COMPOSE_FILE) logs -f

logs-%: ## 🪵 Affiche les logs d’un service spécifique (ex: make logs-web)
	@echo "$(CYAN)🪵 Logs du service '$*' :$(RESET)"
	@$(DOCKER_COMPOSE) -f $(DOCKER_COMPOSE_FILE) logs -f "$*"

build: ## 🛠️ Build les services
	@echo "$(YELLOW)🏗️  Construction des services...$(RESET)"
	@$(DOCKER_COMPOSE) -f $(DOCKER_COMPOSE_FILE) build

clean: ## 🧹 Supprime les volumes, images et conteneurs
	@echo "$(RED)🔥 Nettoyage complet...$(RESET)"
	@$(DOCKER_COMPOSE) -f $(DOCKER_COMPOSE_FILE) down --volumes --rmi all

top: ## 📈 Affiche la consommation des services
	@echo "$(GREEN)📊 Ressources utilisées par les services :$(RESET)"
	@$(DOCKER_COMPOSE) -f $(DOCKER_COMPOSE_FILE) stats --no-stream

top-watch: ## 👀 Surveille la consommation des services en temps réel
	@echo "$(GREEN)👀 Ouverture de la surveillance des ressources...$(RESET)"
	@$(DOCKER_COMPOSE) -f $(DOCKER_COMPOSE_FILE) stats

bash-%: ## 📦 Accès au conteneur d'un service spécifique (ex: make bash-app)
	@echo "$(BLUE)📦 Accès au conteneur '$*'...$(RESET)"
	@$(DOCKER_COMPOSE) -f $(DOCKER_COMPOSE_FILE) exec "$*" bash

update: ## 🔄 Installe ou met à jour les dépendances
	@echo "$(YELLOW)🔄 Mise à jour des dépendances...$(RESET)"
	@$(DOCKER_COMPOSE) -f $(DOCKER_COMPOSE_FILE) exec -T app composer update --no-interaction --optimize-autoloader
	@$(DOCKER_COMPOSE) -f $(DOCKER_COMPOSE_FILE) exec -T app php bin/console assets:install --symlink
	@$(DOCKER_COMPOSE) -f $(DOCKER_COMPOSE_FILE) exec -T watcher npm install --no-audit
	@echo "$(GREEN)✅ Dépendances mises à jour !$(RESET)"

init-db: ## Créer la base de données si non existante
	@echo "$(YELLOW)🔄 Création de la base de données (si non-existante)...$(RESET)"
	@$(DOCKER_COMPOSE) -f $(DOCKER_COMPOSE_FILE) exec -T app php bin/console doctrine:database:create --if-not-exists
	@echo "$(GREEN)✅ Terminée.$(RESET)"

gen-migration: ## 🛠️ Générer une migration doctrine
	@echo "$(YELLOW)🏗️ Génération d'une migration doctrine...$(RESET)"
	@$(DOCKER_COMPOSE) -f $(DOCKER_COMPOSE_FILE) exec -T app php bin/console make:migration
	@echo "$(GREEN)✅ Génération terminée.$(RESET)"

migrate: ## 🔄 Initialiser et/ou exécuter les migrations doctrine
	@echo "$(YELLOW)🔄 Initialisation et exécution des migrations...$(RESET)"
	@$(DOCKER_COMPOSE) -f $(DOCKER_COMPOSE_FILE) exec -T app php bin/console doctrine:database:create --if-not-exists
	@$(DOCKER_COMPOSE) -f $(DOCKER_COMPOSE_FILE) exec -T app php bin/console doctrine:migrations:migrate --no-interaction
	@echo "$(GREEN)✅ Migrations terminées.$(RESET)"

migrate-%: ## 🔄 Revenir à la migration en paramètre (ex: make migrate-"DoctrineMigrations\Version20250926144001") - Autres options: prev, next, latest, first (ex: make migrate-latest)
	@echo "$(YELLOW)🔄 Migration en cours...$(RESET)"
	@$(DOCKER_COMPOSE) -f $(DOCKER_COMPOSE_FILE) exec -T app php bin/console doctrine:migrations:migrate "$*"
	@echo "$(GREEN)✅ Migration terminée.$(RESET)"

translate-%: ## 🛠️ Générer les fichiers de traductions
	@echo "$(YELLOW)📚 Génération des fichiers de traductions pour le locale '$*'...$(RESET)"
	@$(DOCKER_COMPOSE) -f $(DOCKER_COMPOSE_FILE) exec -T app php bin/console translation:extract --prefix="NEW_" --format=yaml --force "$*"
	@echo "$(GREEN)✅ Génération des fichiers de traductions terminée.$(RESET)"

routes: ## 🛠️ Afficher les routes
	@echo "$(YELLOW)🛠️ Affichage des routes...$(RESET)"
	@$(DOCKER_COMPOSE) -f $(DOCKER_COMPOSE_FILE) exec -T app php bin/console debug:router
	@echo "$(GREEN)✅ Affichage des routes terminée.$(RESET)"

test: ## 🧪 Exécuter les tests unitaires
	@echo "$(YELLOW)🧪 Exécuter les tests unitaires...$(RESET)"
	@$(DOCKER_COMPOSE) -f $(DOCKER_COMPOSE_FILE) exec -T -e "APP_ENV=test" app php bin/phpunit
	@echo "$(GREEN)✅ Tests unitaires terminées.$(RESET)"

create-%: ## 🙋 Création d'un objet Symfony (ex: make create-entity - équivaut à make:entity)
	@echo "$(YELLOW)🙋 Création d'un nouvel objet Symfony...$(RESET)"
	@$(DOCKER_COMPOSE) -f $(DOCKER_COMPOSE_FILE) exec -T app php bin/console make:"$*"
	@echo "$(GREEN)✅ Création de l'objet terminée.$(RESET)"