# AGENTS.md — packages/landing

Next.js 16 (App Router) static-export site for companion.spotify.com, deployed to
GitHub Pages at `https://hieudoanm.github.io/companion.spotify.com/` (project site —
`basePath: "/companion.spotify.com"`, `assetPrefix` likewise in production).

## Commands

```bash
pnpm install
pnpm run dev      # dev server (basePath applies)
pnpm run build    # static export → out/ (uploaded to Pages by CI)
pnpm run lint
pnpm run typecheck
pnpm run test     # vitest
```

## Structure

- `src/app/(site)/layout.tsx` — site chrome: `Navbar` + `Footer` molecules.
- `src/app/(site)/page.tsx` — home: Hero + Features + Terminal demo + CTA.
- `src/app/(site)/app/page.tsx` — the Wrapped analyzer (`/app`).
- `src/app/(site)/blog/page.tsx` — single blog post rendered from
  `md/posts/how-it-works.md` via `marked` + `@tailwindcss/typography`.
- `src/components/molecules/` — shared landing molecules (byte-identical
  across `hieudoanm/*/packages/landing` repos; only `ThemeToggle` theme names
  differ).
- `src/components/routes/wrapped/` — analyzer UI: `WrappedApp` (upload),
  `StatsView`, `TopList`, `TrendChart`.
- `src/lib/spotify/` — the stats engine: `types.ts` (`PlayEvent`,
  `WrappedStats`), `parse.ts` (fflate unzip + export-format normalizers),
  `stats.ts` (`computeStats`).
- `md/posts/` — blog post sources (markdown, read at build time).
- `public/` — `logo.svg`, `favicon.svg` branding.

## Conventions

- Keep `output: "export"` — no API routes, middleware, or request-time
  rendering. The analyzer must stay fully client-side: user data never
  leaves the browser (that is the product's core promise).
- `basePath` is `/companion.spotify.com` in production — asset URLs in metadata
  are already basePath-aware via `metadataBase`; raw `fetch`/`<img>` URLs
  must be prefixed manually.
- Themes `wrapped-dark` (dark, default) / `wrapped-light` on `<html>` via
  `data-theme`; keep the init script (`wrapped-theme` localStorage key) and
  `ThemeToggle` constants in sync.
- Keep source files under ~200 lines — split components rather than grow.
- The CLI crate (`crates/`) shares the same `PlayEvent`/`computeStats`
  semantics; keep stat definitions consistent between the two.

## Validation

`pnpm run lint` + `pnpm run typecheck` + `pnpm run build` (must produce
`out/`).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
