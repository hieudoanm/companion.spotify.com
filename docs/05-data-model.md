# 05 — Data Model

- **PlayEvent** — `{ ts, track, artist, ms_played }` from
  `StreamingHistory*.json` (`endTime`, `trackName`, `artistName`,
  `msPlayed`).
- **TrackRef / ArtistRef** — ids resolved from `YourLibrary.json` /
  `following/artists.json` where available; names are the fallback key
  because export files are not consistently joined.
- **WrappedReport** — the canonical output:
  - `top_artists` / `top_tracks` — ranked by play count and ms played,
    windows: all-time, per year, last 30/90 days.
  - `minutes_by_month` — ms-played buckets per calendar month.
  - `streaks` — longest + current consecutive-day streaks.
  - `genres` — counts derived from top/followed artists' genres.
- **Schema drift policy** — every parser tolerates missing fields;
  `doctor` lists which expected files were absent.
- **Rust ↔ TS parity** — the landing app ports `stats.rs`; divergences
  must be documented here.
