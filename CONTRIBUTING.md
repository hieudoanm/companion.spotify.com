# Contributing

## Ground rules

- Keep every commit runnable: `cargo build --workspace` must pass.
- `cargo test --workspace`, `cargo clippy --workspace --all-targets --
  -D warnings`, and `cargo fmt --all -- --check` must be clean.
- Minimal diffs — no unrelated formatting churn.

## Privacy rules (non-negotiable)

- Export data never leaves the user's machine. No telemetry, no upload
  endpoint, no analytics on parsed listening history.
- The landing upload app must parse the zip entirely client-side; do not add
  server actions or API routes that receive export data.
- Fixtures in tests must be synthetic — never commit a real export.

## Adding a stat

1. Define the aggregation in `crates/spotify-wrapped-core` with unit tests
   over synthetic fixtures.
2. Surface it in the CLI output (`analyze`/`report`/`json`).
3. Mirror it in the landing app's TypeScript port and note the mapping in
   `docs/05-data-model.md`.

## Security

- The zip parser must guard against zip-slip paths and decompression bombs —
  cap uncompressed sizes and reject `..` entries.
