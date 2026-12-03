//! Analysis: turn raw `PlayEvent`s into a [`WrappedReport`].

use std::collections::{BTreeMap, HashMap, HashSet};

use chrono::{Duration, NaiveDate, Timelike};

use crate::types::{
    ArtistSummary, DaySummary, Personality, PlayEvent, TrackSummary, WrappedReport,
};

/// Minimum plays for a day to count toward streaks/activity — any play counts.
const _: () = ();

/// Analyze play events into a Wrapped report.
///
/// Deterministic: summaries are sorted by `plays` desc, then `ms_played`
/// desc, then name asc. All aggregation is O(n) over the events.
pub fn analyze(events: &[PlayEvent]) -> WrappedReport {
    let mut report = WrappedReport {
        period_start: None,
        period_end: None,
        total_plays: events.len() as u64,
        total_ms_played: events.iter().map(|e| e.ms_played).sum(),
        unique_tracks: 0,
        unique_artists: 0,
        active_days: 0,
        longest_streak_days: 0,
        current_streak_days: 0,
        top_artists: Vec::new(),
        top_tracks: Vec::new(),
        top_days: Vec::new(),
        hour_histogram: [0; 24],
        personality: Personality::AllRounder,
    };

    if events.is_empty() {
        return report;
    }

    let mut artists: HashMap<&str, ArtistAcc> = HashMap::new();
    let mut tracks: HashMap<(&str, &str), TrackAcc> = HashMap::new();
    let mut days: BTreeMap<NaiveDate, DayAcc> = BTreeMap::new();
    let mut track_names: HashSet<&str> = HashSet::new();
    let mut artist_names: HashSet<&str> = HashSet::new();
    let mut min_ts = events[0].ts;
    let mut max_ts = events[0].ts;

    for e in events {
        min_ts = min_ts.min(e.ts);
        max_ts = max_ts.max(e.ts);
        report.hour_histogram[e.ts.hour() as usize] += 1;

        artist_names.insert(e.artist_name.as_str());
        track_names.insert(e.track_name.as_str());

        let artist = artists.entry(e.artist_name.as_str()).or_default();
        artist.plays += 1;
        artist.ms_played += e.ms_played;
        artist.track_names.insert(e.track_name.as_str());

        let track = tracks
            .entry((e.track_name.as_str(), e.artist_name.as_str()))
            .or_default();
        track.plays += 1;
        track.ms_played += e.ms_played;

        let day = days.entry(e.ts.date_naive()).or_default();
        day.plays += 1;
        day.ms_played += e.ms_played;
    }

    report.period_start = Some(min_ts.date_naive());
    report.period_end = Some(max_ts.date_naive());
    report.unique_tracks = track_names.len();
    report.unique_artists = artist_names.len();
    report.active_days = days.len();

    report.top_artists = artists
        .into_iter()
        .map(|(name, acc)| ArtistSummary {
            name: name.to_string(),
            plays: acc.plays,
            ms_played: acc.ms_played,
            unique_tracks: acc.track_names.len(),
        })
        .collect();
    sort_summaries(&mut report.top_artists);

    report.top_tracks = tracks
        .into_iter()
        .map(|((name, artist), acc)| TrackSummary {
            name: name.to_string(),
            artist_name: artist.to_string(),
            plays: acc.plays,
            ms_played: acc.ms_played,
        })
        .collect();
    report.top_tracks.sort_by(|a, b| {
        b.plays
            .cmp(&a.plays)
            .then(b.ms_played.cmp(&a.ms_played))
            .then(a.name.cmp(&b.name))
    });

    report.top_days = days
        .iter()
        .map(|(&date, acc)| DaySummary {
            date,
            plays: acc.plays,
            ms_played: acc.ms_played,
        })
        .collect();
    report.top_days.sort_by(|a, b| {
        b.plays
            .cmp(&a.plays)
            .then(b.ms_played.cmp(&a.ms_played))
            .then(a.date.cmp(&b.date))
    });
    // Keep only the top 10 days in the report.
    report.top_days.truncate(10);

    let (longest, current) = streaks(&days);
    report.longest_streak_days = longest;
    report.current_streak_days = current;
    report.personality = personality(&report.hour_histogram);

    report
}

#[derive(Default)]
struct ArtistAcc<'a> {
    plays: u64,
    ms_played: u64,
    track_names: HashSet<&'a str>,
}

#[derive(Default)]
struct TrackAcc {
    plays: u64,
    ms_played: u64,
}

#[derive(Default)]
struct DayAcc {
    plays: u64,
    ms_played: u64,
}

fn sort_summaries(items: &mut [ArtistSummary]) {
    items.sort_by(|a, b| {
        b.plays
            .cmp(&a.plays)
            .then(b.ms_played.cmp(&a.ms_played))
            .then(a.name.cmp(&b.name))
    });
}

/// Longest and current consecutive-day streaks over the set of active days.
fn streaks(days: &BTreeMap<NaiveDate, DayAcc>) -> (u32, u32) {
    let mut longest = 0u32;
    let mut current_run = 0u32;
    let mut prev: Option<NaiveDate> = None;

    for &date in days.keys() {
        match prev {
            Some(p) if date == p + Duration::days(1) => current_run += 1,
            Some(_) => current_run = 1,
            None => current_run = 1,
        }
        longest = longest.max(current_run);
        prev = Some(date);
    }

    // Current streak = trailing run ending on the last active day.
    let mut current = 0u32;
    let mut expected: Option<NaiveDate> = days.keys().next_back().copied();
    for &date in days.keys().rev() {
        match expected {
            Some(e) if date == e => {
                current += 1;
                expected = Some(date - Duration::days(1));
            }
            _ => break,
        }
    }

    (longest, current)
}

/// Classify listening personality from the hour histogram.
///
/// Buckets: night owl 0–5, morning 6–11, afternoon 12–17, evening 18–23.
/// The winning bucket picks the archetype; ties resolve to the earlier bucket
/// in the order owl → morning → afternoon → evening.
fn personality(hours: &[u64; 24]) -> Personality {
    let buckets = [
        (0..6, Personality::NightOwl),
        (6..12, Personality::EarlyBird),
        (12..18, Personality::AllRounder),
        (18..24, Personality::NightListener),
    ];
    let mut best = Personality::AllRounder;
    let mut best_count = 0u64;
    for (range, persona) in buckets {
        let count: u64 = hours[range].iter().sum();
        if count > best_count {
            best_count = count;
            best = persona;
        }
    }
    best
}

#[cfg(test)]
mod tests {
    use super::*;
    use chrono::{TimeZone, Utc};

    fn ev(ts_ms: i64, ms: u64, track: &str, artist: &str) -> PlayEvent {
        PlayEvent {
            ts: Utc.timestamp_millis_opt(ts_ms).unwrap(),
            ms_played: ms,
            track_name: track.to_string(),
            artist_name: artist.to_string(),
            album_name: None,
            track_uri: None,
            platform: None,
        }
    }

    #[test]
    fn empty_events() {
        let report = analyze(&[]);
        assert_eq!(report.total_plays, 0);
        assert_eq!(report.personality, Personality::AllRounder);
        assert!(report.top_artists.is_empty());
    }

    #[test]
    fn aggregates_top_items() {
        // Two plays of Song A by Artist X, one of Song B by Artist Y.
        let day = NaiveDate::from_ymd_opt(2024, 6, 1).unwrap();
        let base = day
            .and_hms_opt(12, 0, 0)
            .unwrap()
            .and_utc()
            .timestamp_millis();
        let events = vec![
            ev(base, 1000, "Song A", "Artist X"),
            ev(base + 60_000, 2000, "Song A", "Artist X"),
            ev(base + 120_000, 3000, "Song B", "Artist Y"),
        ];
        let report = analyze(&events);
        assert_eq!(report.total_plays, 3);
        assert_eq!(report.total_ms_played, 6000);
        assert_eq!(report.unique_tracks, 2);
        assert_eq!(report.unique_artists, 2);
        assert_eq!(report.top_artists[0].name, "Artist X");
        assert_eq!(report.top_artists[0].plays, 2);
        assert_eq!(report.top_artists[0].unique_tracks, 1);
        assert_eq!(report.top_tracks[0].name, "Song A");
        assert_eq!(report.longest_streak_days, 1);
        assert_eq!(report.current_streak_days, 1);
    }

    #[test]
    fn streaks_across_consecutive_days() {
        let mut days_map = BTreeMap::new();
        for d in [1, 2, 3, 5, 6, 7, 8] {
            days_map.insert(
                NaiveDate::from_ymd_opt(2024, 1, d).unwrap(),
                DayAcc::default(),
            );
        }
        let (longest, current) = streaks(&days_map);
        assert_eq!(longest, 4); // Jan 5–8
        assert_eq!(current, 4);
    }

    #[test]
    fn personality_buckets() {
        let mut hours = [0u64; 24];
        hours[1..6].fill(10);
        assert_eq!(personality(&hours), Personality::NightOwl);
        hours = [0u64; 24];
        hours[19..23].fill(5);
        assert_eq!(personality(&hours), Personality::NightListener);
    }
}
