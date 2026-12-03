//! spotify-wrapped-wasm — wasm-bindgen wrapper around `spotify-wrapped-core`
//! for the in-browser landing analyzer.
//!
//! Exposes `analyze_export(zip_bytes, tz_offset_minutes)` returning a JSON
//! string shaped like the landing's `WrappedStats` (see
//! `packages/landing/src/lib/spotify/types.ts`). `tz_offset_minutes` is
//! `Date.getTimezoneOffset()` so day/hour buckets match the visitor's local
//! time, mirroring the TypeScript implementation.

mod stats;

use serde::Serialize;
use wasm_bindgen::prelude::*;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct AnalysisResult {
    stats: stats::WrappedStats,
    /// Number of members in the export zip (matches the TS `parsed.files`).
    file_count: usize,
}

/// Analyze a Spotify export zip entirely in the browser.
///
/// `zip_bytes` — raw bytes of the export `.zip`.
/// `tz_offset_minutes` — `new Date().getTimezoneOffset()` at call time.
///
/// Returns a JSON `{ stats, fileCount }` object, or throws on unreadable
/// input / an export with no play events.
#[wasm_bindgen]
pub fn analyze_export(zip_bytes: &[u8], tz_offset_minutes: i32) -> Result<String, JsValue> {
    let events = spotify_wrapped_core::events_from_zip(zip_bytes)
        .map_err(|e| JsValue::from_str(&format!("parse error: {e}")))?;
    let inspection = spotify_wrapped_core::inspect_zip(zip_bytes)
        .map_err(|e| JsValue::from_str(&format!("inspect error: {e}")))?;
    let result = AnalysisResult {
        stats: stats::compute_stats(&events, tz_offset_minutes),
        file_count: inspection.files.len(),
    };
    serde_json::to_string(&result).map_err(|e| JsValue::from_str(&e.to_string()))
}

/// Number of play events found in an export zip (0 on parse failure).
#[wasm_bindgen]
pub fn count_events(zip_bytes: &[u8]) -> Result<u32, JsValue> {
    match spotify_wrapped_core::events_from_zip(zip_bytes) {
        Ok(events) => Ok(events.len() as u32),
        Err(e) => Err(JsValue::from_str(&format!("parse error: {e}"))),
    }
}
