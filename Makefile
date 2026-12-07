# ════════════════════════════════════════════════════════════════════════════
#  BikePark Zaragoza · Comandos del proyecto. `make` muestra la ayuda.
# ════════════════════════════════════════════════════════════════════════════

SHELL := /bin/bash
.DEFAULT_GOAL := help

# Usa la versión de Node de .nvmrc instalada con nvm, sin depender de `nvm use`.
NODE_VERSION := $(shell cat .nvmrc 2>/dev/null)
NODE_BIN     := $(HOME)/.nvm/versions/node/v$(NODE_VERSION)/bin
NODE := export PATH="$(NODE_BIN):$$PATH" COREPACK_ENABLE_DOWNLOAD_PROMPT=0; \
	if [ "$$(node -v 2>/dev/null)" != "v$(NODE_VERSION)" ]; then \
		echo "✖ Necesitas Node $(NODE_VERSION). Instálalo con: nvm install $(NODE_VERSION)"; exit 1; fi; \
	command -v pnpm >/dev/null || corepack enable pnpm;
PNPM := $(NODE) pnpm

-include .env

COMPOSE     := docker compose
BACKUP_DIR  := backups
TIMESTAMP   := $(shell date +%Y%m%d-%H%M%S)

.PHONY: help
help: ## Muestra esta ayuda
	@echo ""
	@echo "  BikePark Zaragoza — uso: make <comando>"
	@awk 'BEGIN {FS = ":.*##"} \
		/^##@/ { printf "\n\033[1m%s\033[0m\n", substr($$0, 5) } \
		/^[a-zA-Z0-9_-]+:.*##/ { printf "  \033[36m%-16s\033[0m %s\n", $$1, $$2 }' $(MAKEFILE_LIST)
	@echo ""

##@ Desarrollo local

.PHONY: setup
setup: ## Primera vez: crea .env, instala dependencias, arranca Postgres, migra y carga el seed
	@test -f .env || (cp .env.example .env && sed -i "s/^PAYLOAD_SECRET=.*/PAYLOAD_SECRET=$$(openssl rand -hex 32)/" .env && echo "→ .env creado: revisa las contraseñas")
	$(MAKE) install
	$(MAKE) migrate
	$(MAKE) seed
	@echo "✓ Listo. 'make dev' y abre http://localhost:3001/admin"

.PHONY: install
install: ## Instala las dependencias
	$(PNPM) install

.PHONY: dev
dev: db-up ## Arranca Postgres y la web en desarrollo → http://localhost:3001 (panel en /admin)
	$(PNPM) dev

.PHONY: dev-clean
dev-clean: db-up ## Como 'dev' pero borrando la caché de Next
	$(PNPM) devsafe

##@ Ver el resultado

URL := $(or $(NEXT_PUBLIC_SERVER_URL),http://localhost:3001)

.PHONY: up
up: db-up ## Arranca la web EN SEGUNDO PLANO → http://localhost:3001 (log en .dev.log)
	@if [ -f .dev.pid ] && kill -0 $$(cat .dev.pid) 2>/dev/null; then echo "• Ya está arrancada (PID $$(cat .dev.pid)) → $(URL)"; exit 0; fi; \
	$(NODE) setsid nohup pnpm dev > .dev.log 2>&1 & echo $$! > .dev.pid; \
	echo -n "→ Arrancando"; for i in $$(seq 1 60); do curl -s -o /dev/null $(URL) && break; echo -n "."; sleep 2; done; echo; \
	curl -s -o /dev/null $(URL) && echo "✓ Web: $(URL) · Panel: $(URL)/admin · Accesos: make portales" || { echo "✖ No responde. Mira: make logs"; exit 1; }

.PHONY: down
down: ## Para la web arrancada con 'make up' (Postgres sigue; para pararlo: make db-down)
	@if [ -f .dev.pid ] && kill -0 $$(cat .dev.pid) 2>/dev/null; then kill -- -$$(cat .dev.pid) 2>/dev/null || kill $$(cat .dev.pid); echo "✓ Web parada"; else echo "• No estaba arrancada"; fi; \
	: > .dev.pid

.PHONY: restart
restart: down up ## Reinicia la web en segundo plano

.PHONY: status
status: ## ¿Está arrancada la web? ¿Y Postgres?
	@if [ -f .dev.pid ] && kill -0 $$(cat .dev.pid) 2>/dev/null; then echo "✓ Web arrancada (PID $$(cat .dev.pid)) → $(URL)"; else echo "✖ Web parada (make up)"; fi
	@$(COMPOSE) ps --format '• {{.Service}}: {{.Status}}' db 2>/dev/null || true

.PHONY: logs
logs: ## Sigue el log de la web arrancada con 'make up' (Ctrl+C para salir)
	@tail -n 50 -f .dev.log

.PHONY: open
open: ## Abre la web y el panel en el navegador
	@xdg-open $(URL) >/dev/null 2>&1 & xdg-open $(URL)/admin >/dev/null 2>&1 &

.PHONY: portales
portales: ## Genera y muestra PORTALES.md (URLs y credenciales locales; no se sube a git)
	@./scripts/portales.sh
	@cat PORTALES.md

##@ Calidad

.PHONY: check
check: lint typecheck test build ## Todo lo necesario antes de cerrar una fase o desplegar

.PHONY: lint
lint: ## ESLint
	$(PNPM) lint

.PHONY: format
format: ## Prettier
	$(PNPM) format

.PHONY: typecheck
typecheck: ## Tipos de TypeScript
	$(PNPM) typecheck

.PHONY: test
test: ## Tests (Vitest)
	$(PNPM) test

.PHONY: build
build: db-up ## Compila para producción (necesita Postgres)
	$(PNPM) build

.PHONY: start
start: ## Arranca la build de producción en local
	$(PNPM) start -p 3001

##@ Payload CMS

.PHONY: types
types: ## Regenera src/payload-types.ts tras cambiar colecciones o globals
	$(PNPM) generate:types

.PHONY: importmap
importmap: ## Regenera el importMap del panel
	$(PNPM) generate:importmap

.PHONY: seed
seed: db-up ## Crea el admin local y rellena los marcadores [PENDIENTE] (idempotente)
	$(PNPM) seed

.PHONY: importar-fotos
importar-fotos: db-up ## Sube las fotos de public/imagenes al CMS (Willy: foto principal y galería; fondo de portada). Idempotente
	$(PNPM) payload run src/seed/importar-fotos.ts

##@ Migraciones

.PHONY: migrate
migrate: db-up ## Aplica las migraciones pendientes
	$(PNPM) migrate

.PHONY: migration
migration: ## Crea una migración tras cambiar el esquema. Uso: make migration name=descripcion
	@test -n "$(name)" || (echo "Falta el nombre: make migration name=descripcion-corta" && exit 1)
	$(PNPM) migrate:create $(name)

.PHONY: migrate-status
migrate-status: ## Estado de las migraciones
	$(PNPM) migrate:status

##@ Base de datos local (Postgres en Docker)

.PHONY: db-up
db-up: ## Arranca Postgres (127.0.0.1:POSTGRES_PORT, 5435 por defecto)
	@$(COMPOSE) up -d --wait db

.PHONY: db-down
db-down: ## Para Postgres (los datos se conservan)
	$(COMPOSE) stop db

.PHONY: db-shell
db-shell: ## Consola psql
	$(COMPOSE) exec db psql -U $(POSTGRES_USER) -d $(POSTGRES_DB)

.PHONY: db-backup
db-backup: ## Copia de seguridad en backups/
	@mkdir -p $(BACKUP_DIR)
	$(COMPOSE) exec -T db pg_dump -U $(POSTGRES_USER) -d $(POSTGRES_DB) -Fc > $(BACKUP_DIR)/bikepark-$(TIMESTAMP).dump
	@echo "✓ Backup en $(BACKUP_DIR)/bikepark-$(TIMESTAMP).dump"

.PHONY: db-restore
db-restore: ## Restaura un backup (¡sobrescribe la BD!). Uso: make db-restore file=backups/bikepark-....dump
	@test -f "$(file)" || (echo "Indica el archivo: make db-restore file=backups/bikepark-....dump" && exit 1)
	@read -p "Esto SOBRESCRIBE la base de datos '$(POSTGRES_DB)'. ¿Seguro? [s/N] " ok && [ "$$ok" = "s" ]
	$(COMPOSE) exec -T db pg_restore -U $(POSTGRES_USER) -d $(POSTGRES_DB) --clean --if-exists --no-owner < $(file)
	@echo "✓ Restaurado desde $(file)"

.PHONY: media-pack
media-pack: ## Empaqueta las fotos locales (media y media-recuerdos) en backups/media.tar.gz para subirlas al VPS
	@mkdir -p $(BACKUP_DIR)
	tar czf $(BACKUP_DIR)/media.tar.gz media media-recuerdos
	@echo "✓ $(BACKUP_DIR)/media.tar.gz"

##@ Producción (Neon): copias y administradores

.PHONY: db-backup-prod
db-backup-prod: ## Copia de la BD de DATABASE_URI (Neon en producción) en backups/. Solo lee
	@mkdir -p $(BACKUP_DIR)
	@URI="$$(grep '^DATABASE_URI=' .env | cut -d= -f2-)"; \
	docker run --rm postgres:18-alpine pg_dump "$$URI" -Fc --no-owner --no-acl > $(BACKUP_DIR)/bikepark-prod-$(TIMESTAMP).dump
	@echo "✓ Backup en $(BACKUP_DIR)/bikepark-prod-$(TIMESTAMP).dump (guárdalo también fuera de este ordenador)"

.PHONY: admin
admin: ## Crea un admin o restablece su contraseña. Uso: make admin email=... (usa la BD de DATABASE_URI)
	@test -n "$(email)" || (echo "Uso: make admin email=persona@ejemplo.com" && exit 1)
	@echo "Base de datos: $$(grep '^DATABASE_URI=' .env | cut -d= -f2- | sed -E 's#^[a-z]+://[^@]*@([^/:?]+).*#\1#')"
	@read -s -p "Nueva contraseña (mín. 12 caracteres): " pass; echo; \
	ADMIN_EMAIL="$(email)" ADMIN_PASSWORD="$$pass" $(PNPM) payload run src/scripts/admin.ts

##@ Producción con Docker (VPS)

.PHONY: deploy
deploy: ## Despliegue completo: Postgres → build de la imagen → web en 127.0.0.1:3001 (migraciones automáticas)
	$(MAKE) db-up
	$(COMPOSE) --profile prod build app
	$(COMPOSE) --profile prod up -d app
	@echo "✓ Web desplegada en 127.0.0.1:3001 (detrás de Caddy)"

.PHONY: media-unpack
media-unpack: ## En el VPS: copia backups/media.tar.gz a los volúmenes de la web (tras make deploy)
	@test -f $(BACKUP_DIR)/media.tar.gz || (echo "Falta $(BACKUP_DIR)/media.tar.gz (make media-pack en local)" && exit 1)
	$(COMPOSE) --profile prod exec -T -u root app sh -c 'tar xzf - -C /app && chown -R nextjs:nodejs /app/media /app/media-recuerdos' < $(BACKUP_DIR)/media.tar.gz
	@echo "✓ Fotos copiadas"

.PHONY: prod-logs
prod-logs: ## Log de la web de producción
	$(COMPOSE) --profile prod logs -f --tail=100 app

.PHONY: prod-ps
prod-ps: ## Estado de los contenedores de producción
	$(COMPOSE) --profile prod ps

.PHONY: prod-down
prod-down: ## Para la web de producción (Postgres sigue)
	$(COMPOSE) --profile prod stop app

##@ Correo de pruebas (Mailpit)

.PHONY: mail-up
mail-up: ## Arranca Mailpit → http://localhost:8025 (requiere SMTP_HOST=127.0.0.1 y SMTP_PORT=1025 en .env; luego 'make restart')
	@$(COMPOSE) --profile mail up -d mail
	@echo "✓ Mailpit: http://localhost:8025 · SMTP en 127.0.0.1:1025"
	@grep -qE '^SMTP_HOST=127.0.0.1' .env && grep -qE '^SMTP_PORT=1025' .env || echo "  → Para que la web envíe aquí, pon en .env: SMTP_HOST=127.0.0.1 y SMTP_PORT=1025 (y luego make restart)"

.PHONY: mail-down
mail-down: ## Para Mailpit
	$(COMPOSE) --profile mail stop mail
