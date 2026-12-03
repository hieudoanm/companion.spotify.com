# spotify-wrapped-core

Spotify data-export parsing and Wrapped-style analysis — the library behind
the `spotify-wrapped` CLI and (eventually) the in-browser landing report.

I/O-free by design: callers pass raw zip/JSON bytes, get back a
`WrappedReport`. Deps: `serde`, `serde_json`, `chrono`, `thiserror`, `zip`.

## Usage

```rust
use spotify_wrapped_core::{analyze, events_from_zip, render_html};

let events = events_from_zip(&zip_bytes)?;
let report = analyze(&events);
let html = render_html(&report);
```

## API surface

| Function | Purpose |
| --- | --- |
| `events_from_zip(&[u8])` | Extract + normalize all play events from an export zip |
| `inspect_zip(&[u8])` | Per-member parse report (used by `spotify-wrapped doctor`) |
| `parse_events(&str)` / `parse_events_many` | Parse history JSON (strict / multi-file) |
| `parse_events_lenient` | Parse what you can, report skipped entries |
| `analyze(&[PlayEvent])` | Build a `WrappedReport` (totals, top-N, streaks, hour histogram, personality) |
| `render_html(&WrappedReport)` | Self-contained HTML report |

See `AGENTS.md` for conventions.
