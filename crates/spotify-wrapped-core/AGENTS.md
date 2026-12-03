# AGENTS.md — spotify-wrapped-core

Library crate: Spotify data-export parsing and Wrapped-style analysis.
Deliberately I/O-free (callers supply bytes/strings) and dependency-light so it
can later compile to `wasm32-unknown-unknown` for the in-browser landing report.

## Commands

Run from the workspace root (`crates/` is a member of the repo-root Cargo
workspace):

```bash
cargo test -p spotify-wrapped-core
cargo clippy -p spotify-wrapped-core --all-targets -- -D warnings
cargo fmt --all -- --check
```

## Structure

- `src/types.rs` — `PlayEvent` (normalized play), `WrappedReport` + summary
  types (`ArtistSummary`, `TrackSummary`, `DaySummary`, `Personality`).
- `src/parse.rs` — zip/JSON ingestion: `events_from_zip`, `inspect_zip`,
  `parse_events`, `parse_events_lenient`, `parse_events_many`, `sort_events`.
  Handles `Streaming_History.json`, `extended_streaming_history*.json`, and
  legacy `MyData.json` (epoch-ms vs epoch-s `ts` detection).
- `src/analysis.rs` — `analyze(&[PlayEvent]) -> WrappedReport`: totals,
  top-N by plays, streaks, hour histogram, personality classification.
- `src/report.rs` — `render_html(&WrappedReport) -> String`: self-contained
  HTML Wrapped report (inline CSS, no external assets).
- `src/lib.rs` — module wiring + public re-exports.

## Conventions

- No filesystem/network access — pure functions over `&[u8]`/`&str`.
- Parsing must tolerate evolving Spotify export schemas: missing/renamed
  fields, malformed JSON members, mixed export versions. Never panic; use
  `parse_events_lenient` + `inspect_zip` when the caller needs a per-file
  skip report (`doctor` relies on this).
- Stat definitions here are mirrored by the landing app's TypeScript port in
  `packages/landing/src/lib/spotify/` — keep top-N windows, streak rules, and
  aggregation semantics identical; document deliberate divergence in
  `docs/05-data-model.md`.
- Keep public API additions additive; this crate is consumed by
  `spotify-wrapped-cli` and potentially wasm consumers.

## Validation

`cargo test -p spotify-wrapped-core`, `clippy -D warnings`, and
`cargo fmt --check` must stay clean.
