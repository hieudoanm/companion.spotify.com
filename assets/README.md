# assets/

Canonical branding sources for companion.spotify.com.

## Layout

```text
assets/
├── branding/
│   ├── svg/    # canonical SVG sources — edit these, never the PNGs
│   └── png/    # generated PNG renders (assets/svg-to-png.sh)
├── svg-to-png.sh   # every */svg/*.svg → sibling */png/*.png (rsvg-convert)
└── sync-assets.sh  # branding → packages/landing/public/ (rsvg-convert + magick)
```

## Workflow

1. Edit SVGs under `branding/svg/` — `logo.svg`, `og.svg`, `favicon.svg`.
2. `./assets/svg-to-png.sh` — regenerate `branding/png/` previews.
3. `./assets/sync-assets.sh` — copy SVGs into `packages/landing/public/`
   and re-render `logo.png` (512×512), `og.png` (1200×630), and
   `favicon.ico` (16/32/48/256 via ImageMagick).

Requires `brew install librsvg imagemagick` on macOS.

## Palette

- Spotify green `#1db954` mark background + white vinyl record (`PiVinylRecord` from react-icons/pi)

- Dark `#121212` background (matches the `wrapped` theme)
