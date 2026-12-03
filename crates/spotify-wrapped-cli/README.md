# spotify-wrapped-cli

`spotify-wrapped` — command-line interface for Spotify data-export analysis.
Thin clap wrapper over [`spotify-wrapped-core`](../spotify-wrapped-core).

## Install / build

```bash
cargo build --release -p spotify-wrapped-cli
# binary: target/release/spotify-wrapped
```

## Usage

```bash
spotify-wrapped analyze path/to/export.zip [--top N] [--json]
spotify-wrapped json path/to/export.zip
spotify-wrapped report path/to/export.zip [-o wrapped-report.html]
spotify-wrapped doctor path/to/export.zip [--json]
```

`analyze`/`json`/`report` accept a `.zip`, a single `*.json` history file, or
a directory of `*.json` files. `doctor` validates a zip and reports which
members parsed as streaming history.

See `AGENTS.md` for conventions.
