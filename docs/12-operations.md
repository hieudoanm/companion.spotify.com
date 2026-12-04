# 12 — Operations

See [`04-architecture.md`](04-architecture.md) for the crate map.

- **Privacy invariant:** export data never leaves the machine — no
  telemetry, no upload endpoint, no analytics on parsed history.
- **Schema drift:** Spotify changes export formats; keep parsers tolerant
  and extend `doctor` when new files appear.
- **Zip safety:** reject `..` entries and cap decompression size —
  exports are user-supplied archives.
- **Fixture hygiene:** tests use synthetic exports only.
- **Rollback:** CLI releases immutable; landing deploys are atomic Pages
  uploads.

---

## Build & test

```bash
cargo build --workspace        # crates/
cargo test --workspace
cargo clippy --workspace --all-targets -- -D warnings
cargo fmt --all -- --check
```

## Run

```bash
cargo run -p spotify-wrapped-cli -- doctor path/to/export.zip
cargo run -p spotify-wrapped-cli -- analyze path/to/export.zip
cargo run -p spotify-wrapped-cli -- report path/to/export.zip -o out.html
```

## Release

CI on `master` builds `cli-spotify-wrapped-*` binaries for
linux/macos/windows and republishes the rolling `latest` GitHub release
from `RELEASE.md`. Local install: `./scripts/install-local.sh`.
