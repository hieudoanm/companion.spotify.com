# 00 — Overview

Product vision and scope for `companion.spotify.com`.

- **What it is:** Spotify Wrapped-style analysis of your own Spotify data
  export — a Rust CLI plus an in-browser app on the landing page that turn
  the zip Spotify emails you into top-artist/track cards, minutes-by-month
  charts and listening streaks.
- **Why it exists:** Spotify Wrapped only shows one curated recap per year;
  the data export contains the full history, so users can get a Wrapped
  report for any period — and understand how it was computed.
- **Surfaces:** `spotify-wrapped` CLI (`analyze`, `report`, `json`,
  `doctor`), `spotify-wrapped-core` library, `packages/landing` (site +
  in-browser upload app + explainer blog post).
- **Scope boundary:** local-first — export data never leaves the user's
  machine; no accounts, no upload endpoint, no telemetry. Input is strictly
  the official Spotify export zip.
