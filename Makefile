# Makefile — greeting-frontend QA deployment tooling
#
# Deploy the production `dist` to the QA host via SSH (nginx + rsync).
# Comments are in English per constitution Principle V.

QA_HOST := 111.229.4.203
QA_USER := ubuntu
QA_REMOTE_ROOT := /var/www/greeting
QA_API_BASE_URL := http://111.229.4.203:1323

# Disable make's implicit rules for this deploy-only Makefile.
MAKEFLAGS += --no-builtin-rules
.SUFFIXES:

.PHONY: build deployqa

# Build the production bundle (runs type-check/lint/test gates via npm).
build:
	VITE_API_BASE_URL=$(QA_API_BASE_URL) npm run build

# Deploy the production bundle to the QA host.
# Pipeline: build -> deploy-info -> validate dist -> rsync --delete -> fix perms.
deployqa: build
	@echo "==> Writing deploy-info.json"
	@VERSION=$$(node -p "require('./package.json').version"); \
	GIT=$$(git rev-parse --short HEAD); \
	TS=$$(date -u +%Y-%m-%dT%H:%M:%SZ); \
	printf '{"version":"%s","git":"%s","timestamp":"%s","apiBaseUrl":"%s"}\n' "$$VERSION" "$$GIT" "$$TS" "$(QA_API_BASE_URL)" > dist/deploy-info.json
	@test -d dist -a -n "$$(ls -A dist 2>/dev/null)" || { \
		echo "ERROR: dist/ is missing or empty after build. Aborting." >&2; exit 1; }
	@echo "==> Granting write access for rsync"
	ssh $(QA_USER)@$(QA_HOST) "sudo chown -R $(QA_USER):www-data $(QA_REMOTE_ROOT)"
	@echo "==> Pushing dist/ to $(QA_USER)@$(QA_HOST):$(QA_REMOTE_ROOT)"
	rsync -az --delete dist/ $(QA_USER)@$(QA_HOST):$(QA_REMOTE_ROOT)/
	@echo "==> Fixing remote ownership/permissions"
	ssh $(QA_USER)@$(QA_HOST) "sudo chown -R www-data:www-data $(QA_REMOTE_ROOT) && sudo find $(QA_REMOTE_ROOT) -type d -exec chmod 755 {} + && sudo find $(QA_REMOTE_ROOT) -type f -exec chmod 644 {} +"
	@echo "==> Deploy succeeded: http://$(QA_HOST)/"