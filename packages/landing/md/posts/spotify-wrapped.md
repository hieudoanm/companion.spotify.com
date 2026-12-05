---
title: Spotify Wrapped in Rust
description: How companion.spotify.com turns your Spotify data export into a Wrapped-style report with a wasm-portable Rust core.
date: 2026-12-03
order: 1
tags: [rust, wasm, spotify, tutorial]
---

# Spotify Wrapped in Rust

companion.spotify.com turns the data export Spotify emails you — a ZIP of JSON — into
a Wrapped-style report. This notebook walks through the same analysis the CLI
runs, using only three crates: **serde**/**serde_json** for parsing and
**chrono** for time.

Everything here mirrors `crates/spotify-wrapped-core` in the repo: same
`PlayEvent` shape, same aggregation rules, same streak definition.

## The data

Spotify's _Settings → Privacy → Request your data_ export contains
`StreamingHistory*.json` files — arrays of play objects. Two quirks matter for
parsing:

- `ts` is a **string** of milliseconds since epoch (some exports emit a number
  instead).
- Field names are camelCase (`msPlayed`, `trackName`, `artistName`).

The cell below defines the struct and a tolerant timestamp deserializer, then
parses a slice of a real export.

```rust
use serde::Deserialize;
use std::collections::HashMap;

// One row of Spotify's extended streaming history (StreamingHistory*.json).
#[derive(Debug, Deserialize)]
struct PlayEvent {
    /// Milliseconds since epoch — Spotify emits this as a string.
    #[serde(deserialize_with = "de_ts")]
    ts: i64,
    #[serde(rename = "msPlayed")]
    ms_played: u64,
    #[serde(rename = "trackName")]
    track_name: String,
    #[serde(rename = "artistName")]
    artist_name: String,
}

fn de_ts<'de, D>(d: D) -> Result<i64, D::Error>
where
    D: serde::Deserializer<'de>,
{
    let v = serde_json::Value::deserialize(d)?;
    match v {
        serde_json::Value::String(s) => s.trim().parse().map_err(serde::de::Error::custom),
        serde_json::Value::Number(n) => {
            n.as_i64().ok_or_else(|| serde::de::Error::custom("bad ts"))
        }
        _ => Err(serde::de::Error::custom("ts must be string or number")),
    }
}

// A slice of a real export: 14 plays over 8 days.
let json = r#"[
  {"ts":"1704096720000","msPlayed":120000,"trackName":"Blinding Lights","artistName":"The Weeknd","platform":"Android"},
  {"ts":"1704098400000","msPlayed":150000,"trackName":"As It Was","artistName":"Harry Styles","platform":"WebPlayer"},
  {"ts":"1704218700000","msPlayed":180000,"trackName":"Levitating","artistName":"Dua Lipa","platform":"Android"},
  {"ts":"1704220380000","msPlayed":120000,"trackName":"Blinding Lights","artistName":"The Weeknd","platform":"Android"},
  {"ts":"1704284100000","msPlayed":210000,"trackName":"Anti-Hero","artistName":"Taylor Swift","platform":"Android"},
  {"ts":"1704286020000","msPlayed":180000,"trackName":"Levitating","artistName":"Dua Lipa","platform":"iOS"},
  {"ts":"1704403200000","msPlayed":240000,"trackName":"Flowers","artistName":"Miley Cyrus","platform":"WebPlayer"},
  {"ts":"1704405720000","msPlayed":150000,"trackName":"As It Was","artistName":"Harry Styles","platform":"Android"},
  {"ts":"1704441300000","msPlayed":120000,"trackName":"Blinding Lights","artistName":"The Weeknd","platform":"Android"},
  {"ts":"1704568200000","msPlayed":210000,"trackName":"Anti-Hero","artistName":"Taylor Swift","platform":"Android"},
  {"ts":"1704570480000","msPlayed":180000,"trackName":"Levitating","artistName":"Dua Lipa","platform":"iOS"},
  {"ts":"1704634200000","msPlayed":150000,"trackName":"As It Was","artistName":"Harry Styles","platform":"Android"},
  {"ts":"1704755700000","msPlayed":240000,"trackName":"Flowers","artistName":"Miley Cyrus","platform":"WebPlayer"},
  {"ts":"1704701100000","msPlayed":120000,"trackName":"Blinding Lights","artistName":"The Weeknd","platform":"Android"}
]"#;

let events: Vec<PlayEvent> = serde_json::from_str(json).expect("valid export JSON");
let first = &events[0];
println!("parsed {} play events", events.len());
println!("first play: {} — {}", first.artist_name, first.track_name);
```

```text
parsed 14 play events
first play: The Weeknd — Blinding Lights
```

## Time and totals

`chrono` turns epoch-millis into dates. This cell prints the listening period
and total hours — the same numbers `WrappedReport::total_hours` produces.

```rust
use chrono::{TimeZone, Timelike, Utc};

// Chrono turns the raw epoch-ms timestamps into dates and hours.
let first = Utc.timestamp_millis_opt(events[0].ts).unwrap();
let last = Utc.timestamp_millis_opt(events.last().unwrap().ts).unwrap();
let total_ms: u64 = events.iter().map(|e| e.ms_played).sum();
println!("period: {} → {}", first.date_naive(), last.date_naive());
println!("total: {} plays, {:.1} hours", events.len(), total_ms as f64 / 3_600_000.0);
```

```text
parsed 14 play events
first play: The Weeknd — Blinding Lights
period: 2024-01-01 → 2024-01-08
total: 14 plays, 0.7 hours
```

## Top artists

A `HashMap` keyed by artist name accumulates plays and milliseconds — the core
of `ArtistSummary`. Sorting by plays desc (then time) gives the leaderboard.

```rust
// Aggregate per artist — the same HashMap pattern spotify-wrapped-core uses.
#[derive(Default)]
struct Acc { plays: u64, ms: u64 }
let mut artists: HashMap<&str, Acc> = HashMap::new();
for e in &events {
    let a = artists.entry(e.artist_name.as_str()).or_default();
    a.plays += 1;
    a.ms += e.ms_played;
}
let mut ranked: Vec<_> = artists.iter().collect();
ranked.sort_by(|a, b| b.1.plays.cmp(&a.1.plays).then(b.1.ms.cmp(&a.1.ms)));
println!("top artists:");
for (name, acc) in ranked.iter().take(3) {
    println!("  {:<15} {:>2} plays · {:.1}h", name, acc.plays, acc.ms as f64 / 3_600_000.0);
}
```

```text
parsed 14 play events
first play: The Weeknd — Blinding Lights
period: 2024-01-01 → 2024-01-08
total: 14 plays, 0.7 hours
top artists:
  The Weeknd       4 plays · 0.1h
  Dua Lipa         3 plays · 0.1h
  Harry Styles     3 plays · 0.1h
```

## Listening personality

The hour-of-day histogram feeds a simple bucketing rule — the same one
`analysis.rs` uses: night owl (00–05), early bird (06–11), all-rounder (12–17),
night listener (18–23).

```rust
// Hour-of-day histogram → listening personality.
let mut hours = [0u64; 24];
for e in &events {
    let h = Utc.timestamp_millis_opt(e.ts).unwrap().hour() as usize;
    hours[h] += 1;
}
let buckets = [(0..6, "Night Owl"), (6..12, "Early Bird"), (12..18, "All-Rounder"), (18..24, "Night Listener")];
let mut best = "All-Rounder";
let mut best_n = 0;
for (range, name) in buckets {
    let n: u64 = hours[range].iter().sum();
    if n > best_n { best_n = n; best = name; }
}
println!("personality: {best} ({} plays in peak bucket)", best_n);
println!("hour histogram: {:?}", &hours[..]);
```

```text
parsed 14 play events
first play: The Weeknd — Blinding Lights
period: 2024-01-01 → 2024-01-08
total: 14 plays, 0.7 hours
top artists:
  The Weeknd       4 plays · 0.1h
  Dua Lipa         3 plays · 0.1h
  Harry Styles     3 plays · 0.1h
personality: Night Listener (7 plays in peak bucket)
hour histogram: [0, 0, 0, 0, 0, 0, 0, 1, 3, 0, 0, 0, 2, 1, 0, 0, 0, 0, 2, 2, 0, 1, 1, 1]
```

## Streaks

Deduplicate play timestamps to active days, then count the longest run of
consecutive days — `longest_streak_days` in the report.

```rust
use chrono::NaiveDate;

// Consecutive-day streaks — same rule as WrappedReport::longest_streak_days.
let mut days: Vec<NaiveDate> = events.iter()
    .map(|e| Utc.timestamp_millis_opt(e.ts).unwrap().date_naive())
    .collect();
days.sort();
days.dedup();
let mut longest = 0u32;
let mut run = 0u32;
let mut prev: Option<NaiveDate> = None;
for d in &days {
    run = match prev {
        Some(p) if *d == p + chrono::Duration::days(1) => run + 1,
        _ => 1,
    };
    longest = longest.max(run);
    prev = Some(*d);
}
println!("active days: {}", days.len());
println!("longest streak: {longest} consecutive days");
```

```text
parsed 14 play events
first play: The Weeknd — Blinding Lights
period: 2024-01-01 → 2024-01-08
total: 14 plays, 0.7 hours
top artists:
  The Weeknd       4 plays · 0.1h
  Dua Lipa         3 plays · 0.1h
  Harry Styles     3 plays · 0.1h
personality: Night Listener (7 plays in peak bucket)
hour histogram: [0, 0, 0, 0, 0, 0, 0, 1, 3, 0, 0, 0, 2, 1, 0, 0, 0, 0, 2, 2, 0, 1, 1, 1]
active days: 8
longest streak: 8 consecutive days
```

## Next steps

This notebook is the teaching version. The production version lives in
`crates/spotify-wrapped-core` — it additionally handles the full export ZIP
(skipping non-play JSON members), all `StreamingHistory*` files at once, top
tracks and busiest days, current-streak tracking, and the self-contained HTML
report. The CLI wraps it in `analyze` / `json` / `report` / `doctor`
subcommands.
