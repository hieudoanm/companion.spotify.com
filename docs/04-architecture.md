# 04 — Architecture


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

---

## Crates

| Crate                | Role                                                        |
| -------------------- | ----------------------------------------------------------- |
| `spotify-wrapped-core` | export zip extraction, stream/library parsing, stats aggregation, report model |
| `spotify-wrapped-cli`  | `spotify-wrapped` binary (clap, thin)                        |

## Data flow

```
export.zip ──► export.rs (safe unzip)
                  │ StreamingHistory*.json · library/*.json · playlists/*.json
                  ▼
            streams.rs / library.rs ──► play events + entities
                  ▼
            stats.rs ──► WrappedReport
                  ▼
        CLI: terminal / HTML / JSON renderers
        web: packages/landing TS port → identical report in-browser
```

## Key decisions

- **Local-first** — no server, no upload; the landing app parses client-side.
- **Names, not ids** — export files join loosely; stats key on artist/track
  names with library ids as enrichment when present.
- **Tolerant parsing** — schemas drift; missing fields degrade, never panic.
- **Shared stat rules** — Rust core and TS port implement the same
  definitions; divergences are documented in `docs/05-data-model.md`.
- **Thin CLI** — all logic in `spotify-wrapped-core`.
