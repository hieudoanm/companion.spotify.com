# 11 — Deployment

- **CLI:** `./scripts/install.sh` (prebuilt release binary →
  `~/.local/bin`) or `./scripts/install-local.sh` (build + install from
  this checkout); `cargo install --path crates/spotify-wrapped-cli` also
  works. CI publishes a rolling `latest` GitHub release on `master`.
- **Landing:** `packages/landing` → static export `out/` → GitHub Pages
  at `https://hieudoanm.github.io/companion.spotify.com/`; CI `landing-build` + `landing-deploy` jobs publish `out/` to GitHub Pages.
- **Data:** none — everything is local; no server, no storage.
