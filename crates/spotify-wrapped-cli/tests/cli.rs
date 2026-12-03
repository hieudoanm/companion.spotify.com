//! Integration tests — run the real `spotify-wrapped` binary against fixture
//! exports (zip / single JSON / directory).

use std::fs;
use std::io::Write;
use std::path::PathBuf;
use std::process::Command;
use std::sync::atomic::{AtomicUsize, Ordering};

const SAMPLE: &str = r#"[
    {"ts":"1704067200000","msPlayed":180000,"trackName":"Song A","artistName":"Artist X","albumName":"Album","spotify_track_uri":"spotify:track:1","platform":"Android"},
    {"ts":"1704153600000","msPlayed":200000,"trackName":"Song A","artistName":"Artist X"},
    {"ts":"1704240000000","msPlayed":150000,"trackName":"Song B","artistName":"Artist Y","platform":"WebPlayer"}
]"#;

struct Fixture {
    dir: PathBuf,
    zip: PathBuf,
    json: PathBuf,
    dir_input: PathBuf,
}

static COUNTER: AtomicUsize = AtomicUsize::new(0);

fn tmp_dir(tag: &str) -> PathBuf {
    let n = COUNTER.fetch_add(1, Ordering::SeqCst);
    std::env::temp_dir().join(format!("sw-cli-{tag}-{}-{n}", std::process::id()))
}

impl Fixture {
    fn new() -> Self {
        let dir = tmp_dir("fixture");
        let _ = fs::remove_dir_all(&dir);
        fs::create_dir_all(&dir).unwrap();

        // export.zip with a play file + noise members
        let zip_path = dir.join("export.zip");
        {
            let file = fs::File::create(&zip_path).unwrap();
            let mut zw = zip::ZipWriter::new(file);
            let opts = zip::write::SimpleFileOptions::default();
            for (name, contents) in [
                ("StreamingHistory0.json", SAMPLE),
                ("UserCustomImages.json", r#"[{"x":1}]"#),
                ("notes.txt", "hello"),
            ] {
                zw.start_file(name, opts).unwrap();
                zw.write_all(contents.as_bytes()).unwrap();
            }
            zw.finish().unwrap();
        }

        // single json file
        let json_path = dir.join("single.json");
        fs::write(&json_path, SAMPLE).unwrap();

        // directory of json files
        let dir_input = dir.join("export-dir");
        fs::create_dir_all(&dir_input).unwrap();
        fs::write(dir_input.join("StreamingHistory0.json"), SAMPLE).unwrap();
        fs::write(dir_input.join("other.json"), SAMPLE).unwrap();

        Self {
            dir,
            zip: zip_path,
            json: json_path,
            dir_input,
        }
    }
}

impl Drop for Fixture {
    fn drop(&mut self) {
        let _ = fs::remove_dir_all(&self.dir);
    }
}

fn bin() -> Command {
    Command::new(env!("CARGO_BIN_EXE_spotify-wrapped"))
}

fn run(args: &[&str]) -> std::process::Output {
    bin().args(args).output().unwrap()
}

#[test]
fn analyze_zip_text() {
    let f = Fixture::new();
    let out = run(&["analyze", f.zip.to_str().unwrap()]);
    assert!(
        out.status.success(),
        "stderr: {}",
        String::from_utf8_lossy(&out.stderr)
    );
    let stdout = String::from_utf8_lossy(&out.stdout);
    assert!(stdout.contains("Your Spotify Wrapped"));
    assert!(stdout.contains("3 plays"));
    assert!(stdout.contains("Artist X"));
    assert!(stdout.contains("Song B"));
}

#[test]
fn analyze_zip_json_flag() {
    let f = Fixture::new();
    let out = run(&["analyze", f.zip.to_str().unwrap(), "--json"]);
    assert!(out.status.success());
    let v: serde_json::Value = serde_json::from_slice(&out.stdout).unwrap();
    assert_eq!(v["total_plays"], 3);
    assert_eq!(v["unique_artists"], 2);
    assert_eq!(v["top_artists"][0]["name"], "Artist X");
}

#[test]
fn json_subcommand() {
    let f = Fixture::new();
    let out = run(&["json", f.zip.to_str().unwrap()]);
    assert!(out.status.success());
    let v: serde_json::Value = serde_json::from_slice(&out.stdout).unwrap();
    assert_eq!(v["total_plays"], 3);
}

#[test]
fn analyze_single_json_and_dir() {
    let f = Fixture::new();
    for input in [f.json.as_path(), f.dir_input.as_path()] {
        let out = run(&["analyze", input.to_str().unwrap(), "--top", "1"]);
        assert!(out.status.success());
        let stdout = String::from_utf8_lossy(&out.stdout);
        assert!(stdout.contains("Top artists"));
    }
}

#[test]
fn analyze_top_flag_limits_lists() {
    let f = Fixture::new();
    let out = run(&["analyze", f.zip.to_str().unwrap(), "--top", "1"]);
    assert!(out.status.success());
    let stdout = String::from_utf8_lossy(&out.stdout);
    // only one ranked entry under "Top artists"
    let section = stdout
        .split("Top artists")
        .nth(1)
        .and_then(|s| s.split("Top tracks").next())
        .unwrap();
    assert!(section.contains("  1."));
    assert!(!section.contains("  2."));
}

#[test]
fn report_writes_html() {
    let f = Fixture::new();
    let out_path = f.dir.join("report.html");
    let out = run(&[
        "report",
        f.zip.to_str().unwrap(),
        "-o",
        out_path.to_str().unwrap(),
    ]);
    assert!(
        out.status.success(),
        "stderr: {}",
        String::from_utf8_lossy(&out.stderr)
    );
    let html = fs::read_to_string(&out_path).unwrap();
    assert!(html.contains("Your Spotify Wrapped"));
    assert!(html.contains("Artist X"));
    assert!(html.contains("<!DOCTYPE html>"));
}

#[test]
fn doctor_text_and_json() {
    let f = Fixture::new();
    let out = run(&["doctor", f.zip.to_str().unwrap()]);
    assert!(out.status.success());
    let stdout = String::from_utf8_lossy(&out.stdout);
    assert!(stdout.contains("StreamingHistory0.json"));
    assert!(stdout.contains("3 play events"));

    let out = run(&["doctor", f.zip.to_str().unwrap(), "--json"]);
    assert!(out.status.success());
    let v: serde_json::Value = serde_json::from_slice(&out.stdout).unwrap();
    assert_eq!(v["total_events"], 3);
    assert_eq!(v["files"].as_array().unwrap().len(), 3);
}

#[test]
fn doctor_rejects_non_zip() {
    let f = Fixture::new();
    let out = run(&["doctor", f.json.to_str().unwrap()]);
    // doctor expects a file — a .json is a file, but not a zip → error exit
    assert!(!out.status.success());
}

#[test]
fn missing_input_fails() {
    let out = run(&["analyze", "/nonexistent/path/export.zip"]);
    assert!(!out.status.success());
    let stderr = String::from_utf8_lossy(&out.stderr);
    assert!(stderr.contains("not found"));
}

#[test]
fn invalid_json_input_fails() {
    let dir = tmp_dir("bad");
    fs::create_dir_all(&dir).unwrap();
    let bad = dir.join("bad.json");
    fs::write(&bad, "this is not json").unwrap();
    let out = run(&["analyze", bad.to_str().unwrap()]);
    assert!(!out.status.success());
    let _ = fs::remove_dir_all(&dir);
}

#[test]
fn empty_dir_fails() {
    let dir = tmp_dir("empty");
    fs::create_dir_all(&dir).unwrap();
    let out = run(&["analyze", dir.to_str().unwrap()]);
    assert!(!out.status.success());
    let _ = fs::remove_dir_all(&dir);
}

#[test]
fn help_and_version() {
    let out = run(&["--help"]);
    assert!(out.status.success());
    let stdout = String::from_utf8_lossy(&out.stdout);
    assert!(stdout.contains("analyze"));
    assert!(stdout.contains("doctor"));

    let out = run(&["--version"]);
    assert!(out.status.success());
    assert!(String::from_utf8_lossy(&out.stdout).contains("spotify-wrapped"));
}

#[test]
fn zip_with_no_play_events_fails() {
    let dir = tmp_dir("noop");
    fs::create_dir_all(&dir).unwrap();
    let zip_path = dir.join("empty.zip");
    {
        let file = fs::File::create(&zip_path).unwrap();
        let mut zw = zip::ZipWriter::new(file);
        let opts = zip::write::SimpleFileOptions::default();
        zw.start_file("notes.txt", opts).unwrap();
        zw.write_all(b"nothing here").unwrap();
        zw.finish().unwrap();
    }
    let out = run(&["analyze", zip_path.to_str().unwrap()]);
    assert!(!out.status.success());
    let _ = fs::remove_dir_all(&dir);
}
