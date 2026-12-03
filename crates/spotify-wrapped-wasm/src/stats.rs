//! Landing-shaped stats aggregation — mirrors
//! `packages/landing/src/lib/spotify/stats.ts` (`computeStats`) so the wasm
//! report and the TypeScript fallback produce identical numbers.
//!
//! Deliberate divergences from the TS version:
//! - `monthlyTrend` is sorted chronologically (the TS version sorts the
//!   `"Mon YYYY"` labels lexicographically, which scrambles the axis).
//! - Buckets use the caller-supplied timezone offset so day/hour/month
//!   labels match the visitor's locale, same as the TS `Date` getters.

use std::collections::{BTreeMap, HashMap, HashSet};

use chrono::{DateTime, Datelike, FixedOffset, Timelike, Utc, Weekday};
use serde::Serialize;
use spotify_wrapped_core::PlayEvent;

const DAY_MS: i64 = 86_400_000;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TopEntry {
    pub name: String,
    pub ms: u64,
    pub plays: u64,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LabelMs {
    pub label: String,
    pub ms: u64,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct WrappedStats {
    pub events: u64,
    pub total_ms: u64,
    pub unique_artists: usize,
    pub unique_tracks: usize,
    pub days_active: usize,
    pub first_play: Option<String>,
    pub last_play: Option<String>,
    pub top_artists: Vec<TopEntry>,
    pub top_tracks: Vec<TopEntry>,
    pub top_day_of_week: Option<LabelMs>,
    pub top_hour: Option<LabelMs>,
    pub monthly_trend: Vec<LabelMs>,
    pub longest_streak_days: u64,
}

fn top_by<F: Fn(&PlayEvent) -> String>(
    events: &[PlayEvent],
    key: F,
    limit: usize,
) -> Vec<TopEntry> {
    let mut acc: HashMap<String, (u64, u64)> = HashMap::new();
    for e in events {
        let entry = acc.entry(key(e)).or_default();
        entry.0 += e.ms_played;
        entry.1 += 1;
    }
    let mut v: Vec<TopEntry> = acc
        .into_iter()
        .map(|(name, (ms, plays))| TopEntry { name, ms, plays })
        .collect();
    v.sort_by_key(|e| std::cmp::Reverse(e.ms));
    v.truncate(limit);
    v
}

fn weekday_label(w: Weekday) -> &'static str {
    match w {
        Weekday::Sun => "Sun",
        Weekday::Mon => "Mon",
        Weekday::Tue => "Tue",
        Weekday::Wed => "Wed",
        Weekday::Thu => "Thu",
        Weekday::Fri => "Fri",
        Weekday::Sat => "Sat",
    }
}

fn month_label(m: u32) -> &'static str {
    match m {
        1 => "Jan",
        2 => "Feb",
        3 => "Mar",
        4 => "Apr",
        5 => "May",
        6 => "Jun",
        7 => "Jul",
        8 => "Aug",
        9 => "Sep",
        10 => "Oct",
        11 => "Nov",
        _ => "Dec",
    }
}

fn top_label(map: &HashMap<String, u64>) -> Option<LabelMs> {
    map.iter()
        .max_by_key(|(_, ms)| *ms)
        .map(|(label, ms)| LabelMs {
            label: label.clone(),
            ms: *ms,
        })
}

fn longest_streak(days: &HashSet<i64>) -> u64 {
    let mut sorted: Vec<i64> = days.iter().copied().collect();
    sorted.sort_unstable();
    let mut best = 0u64;
    let mut run = 0u64;
    let mut prev: Option<i64> = None;
    for d in sorted {
        run = if prev == Some(d - 1) { run + 1 } else { 1 };
        best = best.max(run);
        prev = Some(d);
    }
    best
}

pub fn compute_stats(events: &[PlayEvent], tz_offset_minutes: i32) -> WrappedStats {
    // JS getTimezoneOffset(): minutes to add to local time to get UTC.
    // Local = UTC - offset ⇒ east seconds = -offset * 60.
    let east = -tz_offset_minutes * 60;
    let offset = FixedOffset::east_opt(east)
        .or_else(|| FixedOffset::east_opt(0))
        .expect("zero offset is always valid");

    let total_ms: u64 = events.iter().map(|e| e.ms_played).sum();
    let artists: HashSet<&str> = events.iter().map(|e| e.artist_name.as_str()).collect();
    let tracks: HashSet<String> = events
        .iter()
        .map(|e| format!("{}::{}", e.artist_name, e.track_name))
        .collect();

    // UTC day buckets — matches the TS `Math.floor(t / DAY_MS)` streak logic.
    let utc_days: HashSet<i64> = events
        .iter()
        .map(|e| e.ts.timestamp_millis() / DAY_MS)
        .collect();

    let mut dow: HashMap<String, u64> = HashMap::new();
    let mut hour: HashMap<String, u64> = HashMap::new();
    // BTreeMap keyed by (year, month) keeps the trend chronological.
    let mut month: BTreeMap<(i32, u32), (String, u64)> = BTreeMap::new();

    let mut first: Option<DateTime<Utc>> = None;
    let mut last: Option<DateTime<Utc>> = None;

    for e in events {
        let local: DateTime<FixedOffset> = e.ts.with_timezone(&offset);
        *dow.entry(weekday_label(local.weekday()).to_string())
            .or_default() += e.ms_played;
        *hour.entry(format!("{:02}:00", local.hour())).or_default() += e.ms_played;
        let key = (local.year(), local.month());
        let label = format!("{} {}", month_label(local.month()), local.year());
        let entry = month.entry(key).or_insert((label, 0));
        entry.1 += e.ms_played;

        first = Some(first.map_or(e.ts, |f| f.min(e.ts)));
        last = Some(last.map_or(e.ts, |l| l.max(e.ts)));
    }

    WrappedStats {
        events: events.len() as u64,
        total_ms,
        unique_artists: artists.len(),
        unique_tracks: tracks.len(),
        days_active: utc_days.len(),
        first_play: first.map(|d| d.to_rfc3339()),
        last_play: last.map(|d| d.to_rfc3339()),
        top_artists: top_by(events, |e| e.artist_name.clone(), 10),
        top_tracks: top_by(
            events,
            |e| format!("{} — {}", e.artist_name, e.track_name),
            10,
        ),
        top_day_of_week: top_label(&dow),
        top_hour: top_label(&hour),
        monthly_trend: month
            .into_values()
            .map(|(label, ms)| LabelMs { label, ms })
            .collect(),
        longest_streak_days: longest_streak(&utc_days),
    }
}
