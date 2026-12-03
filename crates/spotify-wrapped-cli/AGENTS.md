# AGENTS.md — spotify-wrapped-cli

`spotify-wrapped` binary (clap): thin CLI over `spotify-wrapped-core`.
Subcommands: `analyze` (text summary), `json` (machine-readable), `report`
(self-contained HTML), `doctor` (validate an export zip, listing skipped
files).

## Commands

Run from the workspace root:

```bash
cargo build -p spotify-wrapped-cli          # binary: target/debug/spotify-wrapped
cargo run -p spotify-wrapped-cli -- analyze path/to/export.zip --top 10
cargo test -p spotify-wrapped-cli
cargo clippy -p spotify-wrapped-cli --all-targets -- -D warnings
cargo fmt --all -- --check
```

`make analyze ZIP=path/to/export.zip` at the repo root wraps the common case.

## Structure

- `src/main.rs` — clap `Cli`/`Command` definitions, arg parsing, dispatch to
  core functions, text/JSON/HTML output formatting.
- `Cargo.toml` — declares the `spotify-wrapped` binary; deps are
  `anyhow`, `clap`, `serde_json`, `spotify-wrapped-core` (path dep).

## Conventions

- Keep this crate thin — parsing/aggregation/report logic belongs in
  `spotify-wrapped-core`; the CLI only handles I/O (reading the input path,
  writing the HTML file) and presentation.
- Input accepts a `.zip`, a single `*.json` history file, or a directory of
  `*.json` files — preserve that flexibility in `analyze`/`json`/`report`.
- `doctor` must report skipped/unparseable zip members instead of failing
  silently (uses `inspect_zip`); `--json` emits the same data structured.
- Follow clap derive conventions already in `main.rs`; new subcommands get a
  doc comment (it becomes `--help` text).
- All output stays local — never add telemetry or network calls.

## Validation

`cargo test -p spotify-wrapped-cli`, `clippy -D warnings`, and
`cargo fmt --check` must stay clean; smoke-test `analyze`/`doctor` against a
real export zip when touching input handling.
