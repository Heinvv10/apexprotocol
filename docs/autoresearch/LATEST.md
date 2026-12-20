# Apex AutoResearch Report
**Date:** 2026-12-20
**Commit:** `80e4843` (last code commit to `src/`: `75efebf`, 2026-04-24 — **240-day dev freeze**)
**Issues Found:** 7 critical, 8 warnings, 5 suggestions

## Executive Summary
No application code has changed since 2026-04-24; only autoresearch docs and a gitleaks security config fix (PR #51) landed since the last report. All 7 previously reported critical issues remain open. Metrics are stable to slightly improved versus 2026-12-06 (`: any` 209→184, raw `<img>` 20→4 by this run's grep method). Overall health: **5.5/10**. Note: `node_modules` is absent in this environment, so `tsc`/`vitest` were NOT re-run; the 43,622 TS-error figure is carried forward from earlier reports and is unverified this week. Counts below are from grep with test files excluded; the differing methodology means some deltas vs. earlier reports are measurement noise, not real change.

## Health Scores
| Dimension | Score | Notes |
|-----------|-------|-------|
| Architecture | 7/10 | App Router structure sound; 305 API routes; `lib/graphql/schema.ts` 2,284 lines; many files >300 lines (571 incl. tests) |
| Code Quality | 4/10 | 184 `: any`, 130 `as any`, 571 console.error/warn, 5 console.log (comments), 0 empty catch blocks, 22 TODO/FIXME |
| Performance | 6/10 | 0 React.memo; 4 raw `<img>` (report page, brand new/edit); 52 files import missing react-query |
| Security | 3/10 | XSS in content-preview-modal (week 31); 95 mutating routes without evident Zod validation; all cron routes check CRON_SECRET; `/api/brands(.*)` listed as public in middleware (verify route-level auth); gitleaks in CI |
| DX | 5/10 | CI + security workflows, Playwright e2e specs present; 240-day freeze; no node_modules so checks not runnable here; dual auth (Supabase + Clerk) |
| Dependencies | 4/10 | `@tanstack/react-query` not in dependencies (only devtools in devDeps); both `@google/genai` and `@google/generative-ai`; puppeteer + puppeteer-extra in prod deps |
| Design System | 5.5/10 | 1,125 card-tier usages across 234 files; 332 off-palette bg-gray/zinc/neutral; 40 backdrop-blur; 44 `#000000`/`bg-black` hits |
| Feature Coverage | 7/10 | 205/205 self-reported passing; unverified per FEATURE_VERIFICATION.md |
| **Overall** | **5.5/10** | Stable; frozen, with critical issues unresolved |

## Trend vs 2026-12-06
| Metric | Dec 6 | Dec 20 | Trend |
|---|---|---|---|
| `: any` (src, no tests) | 209 | 184 | improved (method differs) |
| `as any` | 134 | 130 | stable |
| console.error/warn | 569 | 571 | stable |
| Raw `<img>` | 20 | 4 | improved (method differs; verify) |
| react-query imports (files) | 54 | 52 | stable |
| backdrop-blur | 40 | 40 | stable |
| off-palette bg | 332 | 332 | stable |
| TODO/FIXME | 22 | 22 | stable |
| Dev freeze (days) | 226 | 240 | +14 |
| Overall score | 5.5 | 5.5 | stable |

## Critical Issues (Fix Now)
1. XSS via `dangerouslySetInnerHTML` — `src/components/create/content-preview-modal.tsx:83` — unsanitized AI/user HTML — wrap with `DOMPurify.sanitize()`.
2. `@tanstack/react-query` missing from dependencies — `package.json` (only `-devtools` at line 100) — 52 files import it; production build cannot resolve — `npm i @tanstack/react-query@^5`.
3. TypeScript build gate (unverified this week) — repo-wide — earlier reports show ~43,622 `tsc` errors; likely largely caused by #2 — install the dep, re-run `npm run typecheck`, triage.
4. Public `/api/brands(.*)` in middleware — `src/middleware.ts` publicRoutes — whole brands API bypasses middleware auth; confirm each handler enforces auth/tenant scoping or narrow the pattern.
5. Mutating routes lacking input validation — `src/app/api/**/route.ts` — 95 POST/PUT/PATCH files show no Zod usage — add schemas, starting with public/cron-adjacent routes.
6. Dual auth systems (Supabase + Clerk) — `src/lib/auth/*`, `src/middleware.ts` — inconsistent coverage risk; CLAUDE.md says Clerk — pick one and document.
7. Type-safety violations — 184 `: any` + 130 `as any` — violates "zero any" rule; replace with `unknown` + guards.

## Warnings (Fix Soon)
1. God files — `src/lib/graphql/schema.ts` (2,284), `src/app/dashboard/brands/page.tsx` (1,506), `src/lib/db/queries/competitor-queries.ts` (1,370) — split by domain.
2. 571 raw console.error/warn — use `src/lib/logger.ts`.
3. 0 React.memo / heavy dashboards — memoize list items and chart wrappers.
4. 40 backdrop-blur uses outside modals — violates design system.
5. 332 off-palette bg-gray/zinc/neutral classes — migrate to design tokens.
6. 44 `#000000`/`bg-black` hits — forbidden pure black backgrounds (some may be overlays; review).
7. Duplicate Google AI SDKs — `package.json` `@google/genai` and `@google/generative-ai` — consolidate.
8. `faq-section.tsx:109` `dangerouslySetInnerHTML` — confirm content is static/trusted.

## Suggestions
1. Replace 4 raw `<img>` (`src/app/report/[brandId]/[period]/page.tsx:160,169`, `new-brand-client.tsx:515`, `brands/[id]/edit/page.tsx:494`) with `next/image` where feasible.
2. Resolve 22 TODO/FIXME markers.
3. Add React Query/Next version policy; `next@^16.1.1` with `eslint-config-next@16.0.8` mismatch — align.
4. Run Playwright e2e in CI and gate `feature_list.json` updates on results.
5. Move puppeteer deps to worker-only image to slim the web bundle/Docker image.

## Quick Wins (< 30 min each)
- [ ] `npm i @tanstack/react-query@^5`
- [ ] DOMPurify in `content-preview-modal.tsx`
- [ ] Align `eslint-config-next` with `next`
- [ ] Drop one of the two Google AI SDKs
- [ ] Swap 4 raw `<img>` tags

## Feature Progress
- Total: 205 | Passing: 205 (100%, self-reported/unverified) | Failing: 0
- Next priority: verify via `tsc`, `vitest`, Playwright rather than adding features; start with citations/dashboard flows.

## Recommended Roadmap
1. This week: add react-query dep, sanitize preview HTML, audit `/api/brands` auth, re-run tsc to get a real error baseline.
2. Next 2 weeks: Zod on mutating routes, auth-provider decision, logger migration.
3. Ongoing: `any` removal, god-file splits, design-token compliance.
