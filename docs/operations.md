# Operations — spotify.wrapped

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
