.PHONY: dev start install test build preview help

.DEFAULT_GOAL := dev

dev: ## Start local Vite development server (http://localhost:5173)
	npm run dev

start: dev ## Alias for dev

install: ## Install npm dependencies
	npm install

test: ## Run unit test suite
	npm test

build: ## Type-check and build production bundle
	npm run build

preview: build ## Build and preview production bundle locally
	npm run preview

help: ## Show available Makefile targets
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-10s\033[0m %s\n", $$1, $$2}'
