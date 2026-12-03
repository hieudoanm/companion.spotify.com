# 03 — User Stories

- As a listener, I want my own Wrapped recap for any year so that I can see
  how my taste changed — accept: `analyze` shows per-year top artists.
- As a privacy-conscious user, I want analysis to happen locally so that my
  listening history is never uploaded — accept: no network egress in code
  paths that touch export data.
- As a non-technical user, I want to drop the zip into a web page and get
  the same cards — accept: landing app produces identical stat values to
  the CLI on the same fixture.
- As a developer, I want a blog post explaining the code so that I can
  adapt the parser for other export formats — accept: post links to the
  real functions in `spotify-wrapped-core`.
