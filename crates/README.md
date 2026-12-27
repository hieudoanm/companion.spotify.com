# crates/ — companion.spotify.com Rust workspace

The Rust workspace behind Spotify Wrapped — shared fetching/analysis logic consumed by the CLI and wasm surface.

Members of the root Cargo workspace. Clients (CLI, desktop, extensions,
landing) never reimplement shared logic — they consume these crates.

| Crate | Kind | Purpose |
| ----- | ---- | ------- |
| [`spotify-wrapped-cli`](spotify-wrapped-cli/) | binary (`spotify-wrapped`) | spotify-wrapped command-line interface |
| [`spotify-wrapped-core`](spotify-wrapped-core/) | library | Spotify data-export parsing and Wrapped-style analysis (wasm-portable) |
| [`spotify-wrapped-wasm`](spotify-wrapped-wasm/) | library | wasm-bindgen wrapper around spotify-wrapped-core for the landing app |

## Layering

```
spotify-wrapped-cli  ──┐
spotify-wrapped-wasm ──┘
```

`spotify-wrapped-core` owns the shared logic; consumers stay thin shells over it.

## Commands

```bash
cargo test --workspace
cargo clippy --workspace --all-targets -- -D warnings
cargo fmt --all -- --check
cargo run -p spotify-wrapped-cli# run the CLI
```

