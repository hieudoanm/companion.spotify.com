# Spotify Companion

[![CI](https://github.com/hieudoanm/companion.spotify.com/actions/workflows/ci.yaml/badge.svg?branch=master)](https://github.com/hieudoanm/companion.spotify.com/actions/workflows/ci.yaml?branch=master) [![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Turn your **Spotify data export** into a Spotify Wrapped-style report — top
artists, tracks, minutes by month, listening streaks and genre breakdown —
computed entirely on your machine. No account, no upload, no telemetry.

Spotify lets you download everything it knows about your listening
(Settings → Privacy → "Download your data") as a zip of JSON files. This
project parses that zip two ways:

- **`spotify-wrapped` CLI** (Rust) — `analyze` prints a terminal report,
  `report` renders a shareable HTML page, `json` emits machine-readable
  stats, `doctor` validates an export.
- **In-browser app** on the landing page — drop the zip into the page and
  get the same Wrapped-style cards, parsed client-side so your data never
  leaves the browser.

Plus a **blog post** explaining how the analysis code works — the zip
format, the aggregation pipeline, and the privacy model.

## Screenshots

![You — listening analytics](packages/landing/screenshots/01-you.png)

| | |
| --- | --- |
| ![Landing](packages/landing/screenshots/00-home.png) | ![Downloads](packages/landing/screenshots/03-downloads.png) |


## Quickstart

```bash
./scripts/install.sh         # prebuilt release → ~/.local/bin
./scripts/install-local.sh   # or build + install from this checkout
```

Get your export from Spotify → Settings → Privacy → "Download your data"
(it arrives as a zip by email), then:

```bash
spotify-wrapped doctor ~/Downloads/spotify_data_export.zip   # validate
spotify-wrapped analyze ~/Downloads/spotify_data_export.zip  # terminal report
spotify-wrapped report ~/Downloads/spotify_data_export.zip -o wrapped.html
```

From a source checkout:

```bash
cargo build --release -p spotify-wrapped-cli
make analyze ZIP=~/Downloads/spotify_data_export.zip
```

## Repository layout

```text
companion.spotify.com/
├── crates/
│   ├── spotify-wrapped-core/     # zip extraction, JSON parsing, aggregation
│   ├── spotify-wrapped-cli/      # spotify-wrapped binary (clap)
│   └── spotify-wrapped-wasm/     # wasm-bindgen wrapper for the in-browser app
├── packages/
│   └── landing/                  # Next.js static site → GitHub Pages
│                                 #   /you upload → /you/results, /me, blog
├── docs/                       # numbered spec docs (00–12)
├── assets/                     # canonical branding SVGs + generated PNGs
└── scripts/                    # install.sh / install-local.sh
```

## Privacy

Everything is local-first:

- The CLI reads the zip from disk; nothing is sent anywhere.
- The landing app parses the zip in the browser with the same stat
  definitions — there is no upload endpoint.
- Test fixtures are synthetic; never commit a real export.

See `docs/00-overview.md` for the product spec and `CONTRIBUTING.md` for the
rules that keep it that way.

## License

[MIT](LICENSE)
