//! Core types for Spotify Wrapped-style analysis.
//!
//! All types are plain data + serde derives so the crate can be compiled to
//! `wasm32-unknown-unknown` and consumed by the landing page later.

use chrono::{DateTime, NaiveDate, Utc};
use serde::{Deserialize, Serialize};

/// A single streamed play from a Spotify data export.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct PlayEvent {
    /// When the play started (milliseconds since epoch, UTC).
    pub ts: DateTime<Utc>,
    /// How long the track was played, in milliseconds.
    pub ms_played: u64,
    pub track_name: String,
    pub artist_name: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub album_name: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub track_uri: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub platform: Option<String>,
}

/// Aggregated stats for one artist.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ArtistSummary {
    pub name: String,
    /// Number of play events.
    pub plays: u64,
    /// Total time listened, in milliseconds.
    pub ms_played: u64,
    /// Distinct tracks played by this artist.
    pub unique_tracks: usize,
}

/// Aggregated stats for one track.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TrackSummary {
    pub name: String,
    pub artist_name: String,
    pub plays: u64,
    pub ms_played: u64,
}

/// Listening activity for a single calendar day (UTC).
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DaySummary {
    pub date: NaiveDate,
    pub plays: u64,
    pub ms_played: u64,
}

/// Listening-personality archetype derived from the hour histogram.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum Personality {
    /// Most listening happens between 00:00–05:59.
    NightOwl,
    /// Most listening happens between 06:00–11:59.
    EarlyBird,
    /// Listening is spread across the waking day.
    AllRounder,
    /// Listening is concentrated in the evening (18:00–23:59).
    NightListener,
}

impl Personality {
    pub fn label(self) -> &'static str {
        match self {
            Personality::NightOwl => "Night Owl",
            Personality::EarlyBird => "Early Bird",
            Personality::AllRounder => "All-Rounder",
            Personality::NightListener => "Night Listener",
        }
    }

    pub fn description(self) -> &'static str {
        match self {
            Personality::NightOwl => "Your headphones come out after midnight.",
            Personality::EarlyBird => "You start the day with your queue already going.",
            Personality::AllRounder => "You listen steadily across the whole day.",
            Personality::NightListener => "Your peak hours are the evening wind-down.",
        }
    }
}

/// The full analysis result — the "Wrapped" for one export.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct WrappedReport {
    /// First and last play dates (YYYY-MM-DD), when any events exist.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub period_start: Option<NaiveDate>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub period_end: Option<NaiveDate>,
    pub total_plays: u64,
    pub total_ms_played: u64,
    pub unique_tracks: usize,
    pub unique_artists: usize,
    /// Days with at least one play.
    pub active_days: usize,
    /// Longest run of consecutive days with ≥1 play.
    pub longest_streak_days: u32,
    /// Current streak: consecutive active days ending on the last active day.
    pub current_streak_days: u32,
    /// Top artists by play count, descending.
    pub top_artists: Vec<ArtistSummary>,
    /// Top tracks by play count, descending.
    pub top_tracks: Vec<TrackSummary>,
    /// Busiest days by play count, descending.
    pub top_days: Vec<DaySummary>,
    /// Play counts per hour of day (UTC), index 0–23.
    pub hour_histogram: [u64; 24],
    pub personality: Personality,
}

impl WrappedReport {
    /// Total listening time in whole hours (rounded down).
    pub fn total_hours(&self) -> u64 {
        self.total_ms_played / 3_600_000
    }

    /// Average ms played per play event.
    pub fn avg_ms_per_play(&self) -> f64 {
        if self.total_plays == 0 {
            0.0
        } else {
            self.total_ms_played as f64 / self.total_plays as f64
        }
    }

    /// Fraction of plays beyond the first listen to each unique track —
    /// `1 - unique_tracks / total_plays`. `0.0` when there are no plays.
    /// Note: keyed on track name only; same-titled tracks by different artists
    /// count as one.
    pub fn repeat_ratio(&self) -> f64 {
        if self.total_plays == 0 {
            return 0.0;
        }
        1.0 - (self.unique_tracks as f64 / self.total_plays as f64)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use chrono::TimeZone;

    fn report(total_plays: u64, total_ms: u64, unique_tracks: usize) -> WrappedReport {
        WrappedReport {
            period_start: None,
            period_end: None,
            total_plays,
            total_ms_played: total_ms,
            unique_tracks,
            unique_artists: 0,
            active_days: 0,
            longest_streak_days: 0,
            current_streak_days: 0,
            top_artists: vec![],
            top_tracks: vec![],
            top_days: vec![],
            hour_histogram: [0; 24],
            personality: Personality::AllRounder,
        }
    }

    #[test]
    fn empty_report_helpers() {
        let r = report(0, 0, 0);
        assert_eq!(r.total_hours(), 0);
        assert_eq!(r.avg_ms_per_play(), 0.0);
        assert_eq!(r.repeat_ratio(), 0.0);
    }

    #[test]
    fn helper_math() {
        let r = report(4, 7_200_000, 2);
        assert_eq!(r.total_hours(), 2);
        assert_eq!(r.avg_ms_per_play(), 1_800_000.0);
        assert!((r.repeat_ratio() - 0.5).abs() < f64::EPSILON);
    }

    #[test]
    fn personality_labels() {
        assert_eq!(Personality::NightOwl.label(), "Night Owl");
        assert_eq!(Personality::EarlyBird.label(), "Early Bird");
        assert_eq!(Personality::AllRounder.label(), "All-Rounder");
        assert_eq!(Personality::NightListener.label(), "Night Listener");
        for p in [
            Personality::NightOwl,
            Personality::EarlyBird,
            Personality::AllRounder,
            Personality::NightListener,
        ] {
            assert!(!p.description().is_empty());
        }
    }

    #[test]
    fn play_event_roundtrip() {
        let e = PlayEvent {
            ts: Utc.timestamp_millis_opt(1_700_000_000_000).unwrap(),
            ms_played: 1000,
            track_name: "T".into(),
            artist_name: "A".into(),
            album_name: Some("Al".into()),
            track_uri: None,
            platform: None,
        };
        let json = serde_json::to_string(&e).unwrap();
        let back: PlayEvent = serde_json::from_str(&json).unwrap();
        assert_eq!(e, back);
    }
}
