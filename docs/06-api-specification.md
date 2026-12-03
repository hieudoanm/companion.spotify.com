# 06 — API Specification

## CLI

```
spotify-wrapped doctor <zip>                 # validate export
spotify-wrapped analyze <zip> [--period all|year|30d|90d]
spotify-wrapped report <zip> -o <file.html> [--period ...]
spotify-wrapped json <zip> [--period ...]    # stats JSON to stdout
```

- Exit codes: `0` ok, `1` usage/IO error, `2` zip invalid or no usable
  history files.
- `json` output is a stable schema — additive changes only.

## Landing app

- Client-side only: zip → `JSZip` → same parsers in TS → same
  `WrappedReport` shape rendered as cards. No endpoints.
