//! spotify-wrapped CLI — analyse a Spotify data export and print or render a
//! Wrapped-style report.

mod figlet;

use std::ffi::OsStr;
use std::fs;
use std::path::{Path, PathBuf};

use anyhow::{Context, Result, bail};
use clap::{Parser, Subcommand};
use spotify_wrapped_core::{
    PlayEvent, WrappedReport, analyze, events_from_zip, inspect_zip, parse_events, render_html,
    sort_events,
};

#[derive(Parser)]
#[command(
    name = "spotify-wrapped",
    version,
    about = "Spotify data-export analysis"
)]
struct Cli {
    #[command(subcommand)]
    command: Command,
}

#[derive(Subcommand)]
enum Command {
    /// Analyse an export and print a text summary.
    Analyze {
        /// Path to a Spotify export `.zip`, a `*.json` history file, or a
        /// directory containing `*.json` history files.
        input: PathBuf,
        /// How many artists/tracks/days to list.
        #[arg(long, default_value_t = 5)]
        top: usize,
        /// Emit the report as JSON instead of text.
        #[arg(long)]
        json: bool,
    },
    /// Emit the analysis report as JSON (same as `analyze --json`).
    Json {
        /// Path to a Spotify export `.zip`, a `*.json` history file, or a
        /// directory containing `*.json` history files.
        input: PathBuf,
    },
    /// Validate an export zip: list every member and whether it parsed as
    /// streaming history. Reports skipped files instead of failing silently.
    Doctor {
        /// Path to a Spotify export `.zip`.
        input: PathBuf,
        /// Emit the inspection as JSON.
        #[arg(long)]
        json: bool,
    },
    /// Analyse an export and render a self-contained HTML Wrapped report.
    Report {
        /// Path to a Spotify export `.zip`, a `*.json` history file, or a
        /// directory containing `*.json` history files.
        input: PathBuf,
        /// Output HTML file.
        #[arg(short, long, default_value = "wrapped-report.html")]
        output: PathBuf,
    },
}

fn main() -> Result<()> {
    eprintln!("{}", figlet::self_banner());
    let cli = Cli::parse();
    match cli.command {
        Command::Analyze { input, top, json } => {
            let events = load_events(&input)?;
            let mut events = events;
            sort_events(&mut events);
            let report = analyze(&events);
            if json {
                println!("{}", serde_json::to_string_pretty(&report)?);
            } else {
                print_text_report(&report, top);
            }
        }
        Command::Json { input } => {
            let events = load_events(&input)?;
            let mut events = events;
            sort_events(&mut events);
            let report = analyze(&events);
            println!("{}", serde_json::to_string_pretty(&report)?);
        }
        Command::Doctor { input, json } => {
            let inspection = inspect_input(&input)?;
            if json {
                println!("{}", serde_json::to_string_pretty(&inspection)?);
            } else {
                print_inspection(&inspection);
            }
        }
        Command::Report { input, output } => {
            let events = load_events(&input)?;
            let mut events = events;
            sort_events(&mut events);
            let report = analyze(&events);
            fs::write(&output, render_html(&report))
                .with_context(|| format!("writing {}", output.display()))?;
            eprintln!("Wrote {}", output.display());
        }
    }
    Ok(())
}

/// Load play events from a zip archive, a single JSON file, or a directory of
/// JSON files. This is the only place filesystem I/O happens — core stays
/// wasm-portable.
fn load_events(input: &Path) -> Result<Vec<PlayEvent>> {
    if !input.exists() {
        bail!("input not found: {}", input.display());
    }

    if input.is_dir() {
        let mut docs = Vec::new();
        for entry in fs::read_dir(input)? {
            let path = entry?.path();
            if path.extension().is_some_and(|e| e == "json") {
                let text = fs::read_to_string(&path)
                    .with_context(|| format!("reading {}", path.display()))?;
                docs.push(text);
            }
        }
        if docs.is_empty() {
            bail!("no *.json files found in {}", input.display());
        }
        let refs: Vec<&str> = docs.iter().map(String::as_str).collect();
        return spotify_wrapped_core::parse_events_many(&refs)
            .map_err(|e| anyhow::anyhow!("parsing JSON files: {e}"));
    }

    let bytes = fs::read(input).with_context(|| format!("reading {}", input.display()))?;
    let is_zip = input
        .extension()
        .and_then(OsStr::to_str)
        .is_some_and(|e| e.eq_ignore_ascii_case("zip"))
        || bytes.starts_with(b"PK\x03\x04");

    if is_zip {
        return events_from_zip(&bytes).map_err(|e| anyhow::anyhow!("reading zip: {e}"));
    }

    let text = String::from_utf8(bytes).context("input is not valid UTF-8 JSON")?;
    parse_events(&text).map_err(|e| anyhow::anyhow!("parsing JSON: {e}"))
}

/// `doctor` only makes sense for zip exports; reject other inputs early.
fn inspect_input(input: &Path) -> Result<spotify_wrapped_core::ZipInspection> {
    if !input.is_file() {
        bail!("doctor expects a single .zip file, got {}", input.display());
    }
    let bytes = fs::read(input).with_context(|| format!("reading {}", input.display()))?;
    inspect_zip(&bytes).map_err(|e| anyhow::anyhow!("invalid export zip: {e}"))
}

fn print_inspection(inspection: &spotify_wrapped_core::ZipInspection) {
    println!("Export inspection");
    println!("==================\n");
    for f in &inspection.files {
        let detail = f
            .detail
            .as_deref()
            .map(|d| format!(" — {d}"))
            .unwrap_or_default();
        match f.kind.as_str() {
            "streaming_history" => println!("  {:<55} {:>6} events", f.name, f.events),
            "non_json" => println!("  {:<55} (non-JSON, ignored)", f.name),
            _ => println!("  {:<55} [{}]{}", f.name, f.kind, detail),
        }
    }
    println!(
        "\nTotal: {} play events across {} files",
        inspection.total_events,
        inspection
            .files
            .iter()
            .filter(|f| f.kind == "streaming_history")
            .count()
    );
}

fn print_text_report(report: &WrappedReport, top: usize) {
    println!("Your Spotify Wrapped");
    println!("====================\n");

    if let (Some(s), Some(e)) = (report.period_start, report.period_end) {
        println!(
            "Period:        {} — {}",
            s.format("%Y-%m-%d"),
            e.format("%Y-%m-%d")
        );
    }
    println!(
        "Listening:     {} plays · {} unique tracks · {} unique artists",
        report.total_plays, report.unique_tracks, report.unique_artists
    );
    println!(
        "Time:          {} hours ({:.1} min/play avg)",
        report.total_hours(),
        report.avg_ms_per_play() / 60_000.0
    );
    println!(
        "Activity:      {} active days · longest streak {}d · current streak {}d",
        report.active_days, report.longest_streak_days, report.current_streak_days
    );
    println!(
        "Personality:   {} — {}",
        report.personality.label(),
        report.personality.description()
    );

    if !report.top_artists.is_empty() {
        println!("\nTop artists");
        for (i, a) in report.top_artists.iter().take(top).enumerate() {
            println!(
                "  {}. {:<30} {:>5} plays · {} tracks",
                i + 1,
                a.name,
                a.plays,
                a.unique_tracks
            );
        }
    }
    if !report.top_tracks.is_empty() {
        println!("\nTop tracks");
        for (i, t) in report.top_tracks.iter().take(top).enumerate() {
            println!(
                "  {}. {:<30} — {:<20} {:>5} plays",
                i + 1,
                t.name,
                t.artist_name,
                t.plays
            );
        }
    }
    if !report.top_days.is_empty() {
        println!("\nBusiest days");
        for d in report.top_days.iter().take(top) {
            println!(
                "  {}  {:>4} plays · {:>5.1} hrs",
                d.date.format("%Y-%m-%d (%a)"),
                d.plays,
                d.ms_played as f64 / 3_600_000.0
            );
        }
    }
}
