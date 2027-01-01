# spotify-wrapped-wasm

wasm-bindgen wrapper around [`spotify-wrapped-core`](../spotify-wrapped-core)
so the landing app can run the same Rust analysis pipeline in the browser.

## Build

```bash
make build-wasm   # cargo build --target wasm32-unknown-unknown + wasm-bindgen → pkg/
```

`pkg/` is generated and gitignored. The landing consumes it as the
`@companion.spotify.com/wasm` pnpm workspace package.

## API

- `analyze_export(zipBytes: Uint8Array, tzOffsetMinutes: number) → string`
  — JSON `{ stats, fileCount }` where `stats` matches the landing's
  `WrappedStats` type (camelCase).
- `count_events(zipBytes: Uint8Array) → number`

See `AGENTS.md` for conventions.
