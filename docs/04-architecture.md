# 04 — Architecture

See [`architecture.md`](architecture.md) for details.

- **`crates/spotify-wrapped-core`** — all logic:
  - `export.rs` — safe zip extraction + file discovery.
  - `streams.rs` — `StreamingHistory*.json` parsing → play events.
  - `library.rs` — saved tracks/albums, playlists, followed artists.
  - `stats.rs` — aggregation: top-N, minutes-by-period, streaks, genres.
  - `report.rs` — report model shared by CLI renderers.
- **`crates/spotify-wrapped-cli`** — thin clap binary: `analyze`,
  `report`, `json`, `doctor`.
- **`packages/landing`** — Next.js site; the upload app ports `export` +
  `stats` to TypeScript (JSZip + streamed JSON) with identical stat rules.

## Data flow

```
export.zip ──► export.rs (safe unzip, file map)
                  │ StreamingHistory*.json, library/*.json, playlists/*.json
                  ▼
            streams.rs / library.rs ──► typed events + entities
                  ▼
            stats.rs ──► WrappedReport { top_artists, top_tracks,
                  │         minutes_by_month, streaks, genres }
                  ▼
        CLI renderers (terminal / HTML / JSON)
        landing app (client-side TS port → same report)
```
