# 09 — Testing Strategy

- **Unit:** parsers + aggregations in `spotify-wrapped-core` over
  synthetic export fixtures (small zips built in-test).
- **CLI:** snapshot-free integration tests on fixture zips for
  `doctor`/`analyze`/`json`.
- **Landing:** vitest component/logic tests; a shared fixture asserts
  Rust and TS produce identical `WrappedReport` values.
- **E2E:** Playwright smoke on the landing (build → serve `out/`).
- **Coverage:** cargo-llvm-cov gate in CI; vitest v8 thresholds in
  `packages/landing`.
