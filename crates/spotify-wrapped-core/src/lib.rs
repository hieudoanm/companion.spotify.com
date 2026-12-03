//! spotify-wrapped-core — Spotify data-export parsing and Wrapped-style
//! analysis.
//!
//! The crate is deliberately I/O-free and dependency-light (serde, serde_json,
//! chrono, thiserror, zip) so it can later be compiled to
//! `wasm32-unknown-unknown` for the in-browser landing report. Callers supply
//! raw bytes/strings; nothing here touches the filesystem.
//!
//! ```no_run
//! # fn demo(zip_bytes: &[u8]) -> Result<spotify_wrapped_core::WrappedReport, spotify_wrapped_core::ParseError> {
//! let events = spotify_wrapped_core::events_from_zip(zip_bytes)?;
//! let report = spotify_wrapped_core::analyze(&events);
//! # Ok(report)
//! # }
//! ```

mod analysis;
mod parse;
mod report;
mod types;

pub use analysis::analyze;
pub use parse::{
    ParseError, ZipFileInspection, ZipInspection, events_from_zip, inspect_zip, parse_events,
    parse_events_lenient, parse_events_many, sort_events,
};
pub use report::render_html;
pub use types::{ArtistSummary, DaySummary, Personality, PlayEvent, TrackSummary, WrappedReport};
