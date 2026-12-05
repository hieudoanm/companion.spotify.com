# AGENTS.md — assets/

Canonical branding for companion.spotify.com. SVGs under `branding/svg/` are the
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
- Palette: Wrapped gradient `#1db954`→`#8d67ab`→`#dc148c`, dark `#121212` (matches globals.css `wrapped` theme).
## Brand mark

- The logo/favicon glyph must come from a **`react-icons/pi` (Phosphor) icon
  SVG** — the same icon set the landing page uses — not a hand-drawn path.
  Keep the existing background/stroke styling when swapping glyphs.
