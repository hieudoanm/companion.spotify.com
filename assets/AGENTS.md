# AGENTS.md — assets/

Canonical branding for spotify.wrapped. SVGs under `branding/svg/` are the
source of truth; everything in `branding/png/` and
`packages/landing/public/` is generated — never edit generated files.

## Commands

```bash
./assets/svg-to-png.sh   # branding/svg/*.svg → branding/png/*.png
./assets/sync-assets.sh  # branding → packages/landing/public/
```

- Requires `rsvg-convert` (librsvg); `sync-assets.sh` also uses `magick`
  (ImageMagick) for `favicon.ico` — skips it with a warning if absent.
- `sync-assets.sh` renders `logo.png` at 512×512, `og.png` at 1200×630,
  and `favicon.ico` at 16/32/48/256.
- Palette: green `#1DB954`/`#1ED760`, rose `#F43F5E`, dark `#0B0B0F`.
