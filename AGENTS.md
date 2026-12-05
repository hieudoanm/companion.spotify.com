# AGENTS.md — companion.spotify.com

Spotify Wrapped-style data analysis for your own Spotify export. Local-first:
the CLI reads the zip Spotify emails you; the landing app parses the same zip
in the browser — no account, no upload, no telemetry.

## Structure

- `crates/spotify-wrapped-core/` — library: export-zip extraction, JSON stream
  parsing (`StreamingHistory`, library, playlists), aggregation (top
  artists/tracks, minutes by period, streaks, genres), report models
- `crates/spotify-wrapped-cli/` — `spotify-wrapped` binary (clap):
  `analyze` (terminal report), `report` (HTML), `json` (machine-readable),
  `doctor` (validate an export zip)
- `packages/landing/` — Next.js 16 static-export site → GitHub Pages
  (`https://hieudoanm.github.io/companion.spotify.com/`, basePath
  `/companion.spotify.com`); includes the in-browser upload app and the blog post
  explaining the analysis code. pnpm 12 + Node 26 + Turborepo workspace
  (see `pnpm-workspace.yaml`)
- `docs/` — numbered spec docs (`00-overview` … `12-operations`)
- `assets/` — canonical branding SVGs + generated PNGs

## Commands

```bash
cargo build --workspace
cargo test --workspace
cargo clippy --workspace --all-targets -- -D warnings
cargo fmt --all -- --check
make analyze ZIP=path/to/export.zip

pnpm install && pnpm build   # turbo build → packages/landing/out/
```

## Conventions

- Everything runs locally. Never add a server-side upload, telemetry, or any
  code path that sends export data off the user's machine — the landing app
  must parse the zip client-side only.
- Spotify export zips contain JSON with evolving schemas across export
  versions — parsing must tolerate missing/renamed fields and never panic on
  malformed input; report skipped files in `doctor` output.
- Aggregation logic lives in `spotify-wrapped-core` and is shared, in spirit,
  with the landing app's TypeScript port — keep the stat definitions
  (top-N windows, streak rules, genre sources) identical and document any
  deliberate divergence in `docs/05-data-model.md`.
- Arrow functions for all JS/TS function declarations; `FC` type for
  components; `@/*` path aliases in `packages/landing`.

## Validation

`cargo test --workspace` + clippy `-D warnings` + `cargo fmt --check` clean;
`pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` once
`packages/landing` exists.
