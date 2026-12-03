//! Parsing Spotify data-export payloads into `PlayEvent`s.
//!
//! Two entry points:
//! - [`parse_events`] — a single JSON document (array of play objects).
//! - [`events_from_zip`] — a full Spotify export `.zip` (any `*.json` member
//!   containing play arrays is read; non-play members are skipped).
//!
//! No filesystem access lives here — callers hand in bytes/strings so the
//! crate stays wasm-portable.

use std::io::{Cursor, Read};

use chrono::{TimeZone, Utc};
use serde::Deserialize;
use thiserror::Error;

use crate::types::PlayEvent;

#[derive(Debug, Error)]
pub enum ParseError {
    #[error("invalid JSON: {0}")]
    Json(#[from] serde_json::Error),
    #[error("invalid ZIP archive: {0}")]
    Zip(#[from] zip::result::ZipError),
    #[error("IO error reading ZIP member: {0}")]
    Io(#[from] std::io::Error),
    #[error("timestamp out of range: {0}")]
    Timestamp(i64),
    #[error("no play events found")]
    Empty,
}

/// Raw shape of one record in `StreamingHistory*.json` (extended streaming
/// history). Field names match Spotify's camelCase export; unknown fields
/// are ignored.
#[derive(Debug, Deserialize)]
struct RawEvent {
    /// Milliseconds since epoch — Spotify emits this as a JSON string or a
    /// number depending on export version.
    #[serde(deserialize_with = "de_ts_ms")]
    ts: i64,
    #[serde(rename = "msPlayed", default, deserialize_with = "de_ms_played")]
    ms_played: u64,
    #[serde(rename = "trackName", default)]
    track_name: String,
    #[serde(rename = "artistName", default)]
    artist_name: String,
    #[serde(rename = "albumName", default)]
    album_name: Option<String>,
    #[serde(rename = "spotify_track_uri", default)]
    track_uri: Option<String>,
    #[serde(default)]
    platform: Option<String>,
}

fn de_ts_ms<'de, D>(deserializer: D) -> Result<i64, D::Error>
where
    D: serde::Deserializer<'de>,
{
    let value = serde_json::Value::deserialize(deserializer)?;
    match value {
        serde_json::Value::String(s) => s.trim().parse::<i64>().map_err(serde::de::Error::custom),
        serde_json::Value::Number(n) => n
            .as_i64()
            .or_else(|| n.as_f64().map(|f| f as i64))
            .ok_or_else(|| serde::de::Error::custom("invalid timestamp")),
        _ => Err(serde::de::Error::custom(
            "timestamp must be string or number",
        )),
    }
}

fn de_ms_played<'de, D>(deserializer: D) -> Result<u64, D::Error>
where
    D: serde::Deserializer<'de>,
{
    let value = serde_json::Value::deserialize(deserializer)?;
    match value {
        serde_json::Value::Number(n) => n
            .as_u64()
            .or_else(|| n.as_f64().map(|f| f.max(0.0) as u64))
            .ok_or_else(|| serde::de::Error::custom("invalid msPlayed")),
        serde_json::Value::String(s) => s
            .trim()
            .parse::<f64>()
            .map(|f| f.max(0.0) as u64)
            .map_err(serde::de::Error::custom),
        _ => Ok(0),
    }
}

impl TryFrom<RawEvent> for PlayEvent {
    type Error = ParseError;

    fn try_from(raw: RawEvent) -> Result<Self, Self::Error> {
        let ts = Utc
            .timestamp_millis_opt(raw.ts)
            .single()
            .ok_or(ParseError::Timestamp(raw.ts))?;
        Ok(PlayEvent {
            ts,
            ms_played: raw.ms_played,
            track_name: raw.track_name,
            artist_name: raw.artist_name,
            album_name: raw.album_name.filter(|s| !s.is_empty()),
            track_uri: raw.track_uri.filter(|s| !s.is_empty()),
            platform: raw.platform.filter(|s| !s.is_empty()),
        })
    }
}

/// Parse one JSON document containing an array of play objects.
///
/// Documents that fail to parse as a `Vec<RawEvent>` return
/// [`ParseError::Json`]; documents that parse but contain zero events return
/// [`ParseError::Empty`].
pub fn parse_events(json: &str) -> Result<Vec<PlayEvent>, ParseError> {
    let raw: Vec<RawEvent> = serde_json::from_str(json)?;
    let events: Vec<PlayEvent> = raw
        .into_iter()
        .map(TryFrom::try_from)
        .collect::<Result<_, _>>()?;
    if events.is_empty() {
        return Err(ParseError::Empty);
    }
    Ok(events)
}

/// Extract play events from a Spotify export ZIP archive.
///
/// Every `*.json` member is attempted as a play array; members that don't
/// parse as play events (e.g. `UserCustomImages.json`, libraries with a
/// different shape) are skipped rather than failing the whole archive.
/// Streaming-history members contribute events; at least one event must be
/// found or [`ParseError::Empty`] is returned.
pub fn events_from_zip(bytes: &[u8]) -> Result<Vec<PlayEvent>, ParseError> {
    let cursor = Cursor::new(bytes);
    let mut archive = zip::ZipArchive::new(cursor)?;
    let mut events = Vec::new();

    for i in 0..archive.len() {
        let mut file = archive.by_index(i)?;
        let name = file.name().map_err(ParseError::Zip)?.into_owned();
        if !file.is_file() || !name.to_ascii_lowercase().ends_with(".json") {
            continue;
        }
        let mut buf = String::new();
        file.read_to_string(&mut buf)?;
        // Members with a different schema (or no play arrays) are skipped.
        if let Ok(mut parsed) = parse_events(&buf) {
            events.append(&mut parsed);
        }
    }

    if events.is_empty() {
        return Err(ParseError::Empty);
    }
    Ok(events)
}

/// Result of inspecting one member of an export ZIP.
#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct ZipFileInspection {
    pub name: String,
    /// `"streaming_history"` when the member parsed as play events,
    /// `"json"` when it parsed as JSON but not as plays, `"non_json"` for
    /// non-`.json` members, `"error"` when reading/parsing failed.
    pub kind: String,
    /// Number of play events found (0 unless `kind == "streaming_history"`).
    pub events: usize,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub detail: Option<String>,
}

/// Outcome of [`inspect_zip`].
#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct ZipInspection {
    pub files: Vec<ZipFileInspection>,
    pub total_events: usize,
}

/// Walk every member of an export ZIP and classify it — used by the CLI's
/// `doctor` command to validate an export without analysing it.
pub fn inspect_zip(bytes: &[u8]) -> Result<ZipInspection, ParseError> {
    let cursor = Cursor::new(bytes);
    let mut archive = zip::ZipArchive::new(cursor)?;
    let mut files = Vec::with_capacity(archive.len());
    let mut total_events = 0usize;

    for i in 0..archive.len() {
        let mut file = archive.by_index(i)?;
        let name = file.name().map_err(ParseError::Zip)?.into_owned();
        if !file.is_file() {
            continue;
        }
        if !name.to_ascii_lowercase().ends_with(".json") {
            files.push(ZipFileInspection {
                name,
                kind: "non_json".to_string(),
                events: 0,
                detail: None,
            });
            continue;
        }
        let mut buf = String::new();
        match file.read_to_string(&mut buf) {
            Ok(_) => match parse_events(&buf) {
                Ok(events) => {
                    total_events += events.len();
                    files.push(ZipFileInspection {
                        name,
                        kind: "streaming_history".to_string(),
                        events: events.len(),
                        detail: None,
                    });
                }
                Err(ParseError::Empty) => files.push(ZipFileInspection {
                    name,
                    kind: "json".to_string(),
                    events: 0,
                    detail: Some("valid JSON but no play events".to_string()),
                }),
                Err(e) => {
                    // Distinguish "valid JSON, wrong schema" from real errors.
                    let is_json = serde_json::from_str::<serde_json::Value>(&buf).is_ok();
                    let detail = if is_json {
                        format!("valid JSON, not a play-events array: {e}")
                    } else {
                        e.to_string()
                    };
                    files.push(ZipFileInspection {
                        name,
                        kind: if is_json { "json" } else { "error" }.to_string(),
                        events: 0,
                        detail: Some(detail),
                    });
                }
            },
            Err(e) => files.push(ZipFileInspection {
                name,
                kind: "error".to_string(),
                events: 0,
                detail: Some(format!("read failed: {e}")),
            }),
        }
    }

    Ok(ZipInspection {
        files,
        total_events,
    })
}

/// Parse several already-decoded JSON documents and concatenate events.
pub fn parse_events_many(json_docs: &[&str]) -> Result<Vec<PlayEvent>, ParseError> {
    let mut events = Vec::new();
    let mut saw_valid = false;
    for doc in json_docs {
        if let Ok(mut parsed) = parse_events(doc) {
            saw_valid = true;
            events.append(&mut parsed);
        }
    }
    if !saw_valid {
        return Err(ParseError::Empty);
    }
    Ok(events)
}

/// Convenience: parse a JSON document that may contain a *single* object or
/// an array — Spotify always emits arrays, but tolerate a bare object.
pub fn parse_events_lenient(json: &str) -> Result<Vec<PlayEvent>, ParseError> {
    match serde_json::from_str::<serde_json::Value>(json) {
        Ok(serde_json::Value::Array(_)) => parse_events(json),
        Ok(serde_json::Value::Object(_)) => {
            let wrapped = format!("[{json}]");
            parse_events(&wrapped)
        }
        _ => Err(ParseError::Empty),
    }
}

/// Sorted copy of `events` by timestamp ascending — handy for tests and for
/// callers that want deterministic order.
pub fn sort_events(events: &mut [PlayEvent]) {
    events.sort_by_key(|e| e.ts);
}
