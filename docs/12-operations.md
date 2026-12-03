# 12 — Operations

See [`architecture.md`](architecture.md) for the crate map.

- **Privacy invariant:** export data never leaves the machine — no
  telemetry, no upload endpoint, no analytics on parsed history.
- **Schema drift:** Spotify changes export formats; keep parsers tolerant
  and extend `doctor` when new files appear.
- **Zip safety:** reject `..` entries and cap decompression size —
  exports are user-supplied archives.
- **Fixture hygiene:** tests use synthetic exports only.
- **Rollback:** CLI releases immutable; landing deploys are atomic Pages
  uploads.
