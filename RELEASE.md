## Spotify Companion — latest build

A local-first toolkit that turns your Spotify data export into a
Spotify Wrapped-style report — top artists, tracks, minutes by month,
listening streaks and genre breakdown — computed entirely on your machine.
No account, no upload, no telemetry: point the CLI at the zip Spotify
emails you and it reads the JSON locally.

### Download

Prebuilt binaries: [latest release](https://github.com/hieudoanm/companion.spotify.com/releases/latest) · [downloads page](https://hieudoanm.github.io/companion.spotify.com/downloads/)

| Platform            | Asset                                                                                                                                              |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Linux x86_64        | [`cli-spotify-wrapped-x86_64-unknown-linux-gnu`](https://github.com/hieudoanm/companion.spotify.com/releases/latest/download/cli-spotify-wrapped-x86_64-unknown-linux-gnu)   |
| Linux ARM64         | [`cli-spotify-wrapped-aarch64-unknown-linux-gnu`](https://github.com/hieudoanm/companion.spotify.com/releases/latest/download/cli-spotify-wrapped-aarch64-unknown-linux-gnu) |
| macOS Apple Silicon | [`cli-spotify-wrapped-aarch64-apple-darwin`](https://github.com/hieudoanm/companion.spotify.com/releases/latest/download/cli-spotify-wrapped-aarch64-apple-darwin)           |
| macOS Intel         | [`cli-spotify-wrapped-x86_64-apple-darwin`](https://github.com/hieudoanm/companion.spotify.com/releases/latest/download/cli-spotify-wrapped-x86_64-apple-darwin)             |
| Windows x86_64      | [`cli-spotify-wrapped-x86_64-pc-windows-msvc.exe`](https://github.com/hieudoanm/companion.spotify.com/releases/latest/download/cli-spotify-wrapped-x86_64-pc-windows-msvc.exe) |
| Windows ARM64       | [`cli-spotify-wrapped-aarch64-pc-windows-msvc.exe`](https://github.com/hieudoanm/companion.spotify.com/releases/latest/download/cli-spotify-wrapped-aarch64-pc-windows-msvc.exe) |

### Quick start

```sh
spotify-wrapped analyze ~/Downloads/spotify_data_export.zip   # terminal report
spotify-wrapped report ~/Downloads/spotify_data_export.zip -o wrapped.html
```

Or use the one-command installer: `./scripts/install.sh` from a source
checkout.

Get your data export from Spotify → Settings → Privacy → "Download your
data". The export arrives as a zip attachment by email.
