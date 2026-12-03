# 01 — Requirements

## Functional requirements

- **FR-1** `spotify-wrapped doctor <zip>` — validate an export archive:
  list recognised files, flag malformed JSON, report schema gaps.
- **FR-2** `spotify-wrapped analyze <zip>` — terminal Wrapped report:
  top artists/tracks (all-time + per year), minutes by month, streaks,
  genre breakdown.
- **FR-3** `spotify-wrapped report <zip> -o out.html` — self-contained
  HTML report styled like Wrapped cards.
- **FR-4** `spotify-wrapped json <zip>` — machine-readable stats for
  piping into other tools.
- **FR-5** Export parsing — streaming history, library, playlists and
  followed artists from the official export zip layout.
- **FR-6** Landing upload app — same stats rendered in-browser; zip parsed
  client-side only.
- **FR-7** Landing blog post — explains the zip format, aggregation
  pipeline and privacy model with real code excerpts.

## Non-functional requirements

- **NFR-1** Local-only — no network calls with export data, ever.
- **NFR-2** Tolerant parsing — export schemas evolve; missing or renamed
  fields degrade gracefully, never panic.
- **NFR-3** Safe unzip — reject `..` paths and cap decompression size
  (zip-slip / bomb guards).
- **NFR-4** `cargo test --workspace` + clippy/fmt clean; Rust and TS stat
  definitions kept in sync.
- **NFR-5** Synthetic fixtures only in tests — never commit a real export.
