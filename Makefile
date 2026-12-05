# companion.spotify.com — Spotify data-export analysis (CLI + landing)
# Common tasks: make help

CARGO ?= cargo
SW ?= $(CARGO) run --release -p spotify-wrapped-cli --

.PHONY: help build release run analyze report test lint fmt fmt-check clippy install clean

help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## ' $(MAKEFILE_LIST) | \
	  awk 'BEGIN {FS = ":.*?## "}; {printf "  %-12s %s\n", $$1, $$2}'

build: ## Debug build (workspace)
	$(CARGO) build

release: ## Release build of the spotify-wrapped CLI
	$(CARGO) build --release -p spotify-wrapped-cli

run: release ## Run spotify-wrapped: make run -- analyze path/to/export.zip
	./target/release/spotify-wrapped $(ARGS)

analyze: release ## Analyse a Spotify export zip (make analyze ZIP=path/to/export.zip)
	./target/release/spotify-wrapped analyze $(ZIP)

report: release ## Render an HTML report (make report ZIP=... OUT=report.html)
	./target/release/spotify-wrapped report $(ZIP) -o $(OUT)

test: ## Run workspace tests
	$(CARGO) test --workspace

lint: clippy ## Alias for clippy

clippy: ## Clippy with warnings denied
	$(CARGO) clippy --workspace --all-targets -- -D warnings

fmt: ## Format all Rust code
	$(CARGO) fmt

fmt-check: ## Verify formatting (CI check)
	$(CARGO) fmt --check

install: release ## Install spotify-wrapped to ~/.local/bin
	cp target/release/spotify-wrapped $${HOME}/.local/bin/spotify-wrapped

clean: ## Remove build outputs
	$(CARGO) clean
