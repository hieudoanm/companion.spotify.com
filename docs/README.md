# companion.spotify.com — Product Specification

Product strategy · Functional requirements · Architecture · Data model ·
Delivery roadmap

> This document is the product-strategy source. The normative implementation
> set is [`00`–`12`](#normative-documents). Where this document and the
> numbered documents disagree on implementation detail, the numbered
> documents govern.

## Normative documents

| #   | Document                                                 | Governs                                                        |
| --- | -------------------------------------------------------- | -------------------------------------------------------------- |
| 00  | [`00-overview.md`](00-overview.md)                       | Product vision and scope                                       |
| 01  | [`01-requirements.md`](01-requirements.md)               | Functional/non-functional requirements                         |
| 02  | [`02-features.md`](02-features.md)                       | User-visible behaviour                                         |
| 03  | [`03-user-stories.md`](03-user-stories.md)               | User goals and acceptance scenarios                            |
| 04  | [`04-architecture.md`](04-architecture.md)               | Crate boundaries, export/aggregation design                    |
| 05  | [`05-data-model.md`](05-data-model.md)                   | Play events, report model, schema-drift policy                 |
| 06  | [`06-api-specification.md`](06-api-specification.md)     | CLI commands, landing app contract                             |
| 07  | [`07-ui-ux-design.md`](07-ui-ux-design.md)               | CLI UX, HTML report, landing + blog                            |
| 08  | [`08-tech-stack.md`](08-tech-stack.md)                   | Allowed technologies and dependency policy                     |
| 09  | [`09-testing-strategy.md`](09-testing-strategy.md)       | Test layers, fixtures, acceptance criteria                     |
| 10  | [`10-implementation-plan.md`](10-implementation-plan.md) | Phased delivery plan                                           |
| 11  | [`11-deployment.md`](11-deployment.md)                   | CI, releases, GitHub Pages                                     |
| 12  | [`12-operations.md`](12-operations.md)                   | Operations: privacy, schema drift, zip safety, rollback        |

---

## 1. Product vision

Spotify Wrapped proves people love seeing their listening data as stories —
but it only ships one curated recap per year and keeps the data on
Spotify's servers. `companion.spotify.com` recreates the experience from the
data export Spotify already gives you: **any period, any stat, entirely
local**. The CLI serves power users and scripts; the landing page serves
everyone else — drop in the zip, get the cards, and read the blog post
that explains exactly how the numbers were computed.

The differentiator is transparency: every number on screen maps to a
function in `spotify-wrapped-core` (and its TypeScript twin in the web
app), and the blog post walks through the real code.
