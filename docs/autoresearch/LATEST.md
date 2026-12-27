# Apex AutoResearch Report
**Date:** 2026-12-27
**Commit:** `1b7cef9` (last code commit to `src/`: `75efebf`, 2026-04-24 — **247-day dev freeze**)
**Issues Found:** 7 critical, 8 warnings, 5 suggestions

## Executive Summary
No application code has changed since 2026-04-24; the only commits since the last report are autoresearch docs. All 7 previously reported critical issues remain open and the overall score is unchanged at 5.5/10. `node_modules` is absent in this environment, so `tsc`/`vitest` were NOT re-run; the ~43,622 TS-error figure is carried forward and unverified. Counts come from grep with test files excluded; some deltas vs older reports are methodology noise.

## Health Scores
| Dimension | Score | Notes |
|-----------|-------|-------|
| Architecture | 7/10 | App Router sound; 305 API routes; `lib/graphql/schema.ts` 2,284 lines; 571 files >300 lines (incl. tests) |
| Code Quality | 4/10 | 184 `: any`, 83 `as any` (non-test), 571 console.error/warn, 5 console.log, 0 empty catch, 0 ts-ignore |
| Performance | 6/10 | No React.memo; 23 raw `<img>`; react-query used without being a dependency |
| Security | 3/10 | XSS in content-preview-modal; ~195 of 305 API routes show no Zod usage; `/api/brands(.*)` public in middleware; all 8 cron routes check CRON_SECRET; gitleaks in CI; no hardcoded secrets found |
| DX | 5/10 | CI + security workflows, 112 test files, prettier config; freeze; deps not installed so checks not runnable here; dual auth |
| Dependencies | 4/10 | `@tanstack/react-query` missing (only devtools, `package.json:100`); two Google AI SDKs; puppeteer in prod deps |
| Design System | 5.5/10 | 234 files use card tiers; 40 backdrop-blur (non-modal usage to review); off-palette gray/zinc classes persist |
| Feature Coverage | 7/10 | 205/205 self-reported passing; unverified per FEATURE_VERIFICATION.md |
| **Overall** | **5.5/10** | Stable; frozen with critical issues unresolved |

## Trend vs 2026-12-20
| Metric | Dec 20 | Dec 27 | Trend |
|---|---|---|---|
| `: any` (non-test) | 184 | 184 | stable |
| console.error/warn | 571 | 571 | stable |
| backdrop-blur | 40 | 40 | stable |
| dangerouslySetInnerHTML | 2 | 2 | stable |
| Dev freeze (days) | 240 | 247 | +7 |
| Overall score | 5.5 | 5.5 | stable |

Raw `<img>` shows 23 this run vs 4 last run: grep method difference (this run counts all `.tsx` outside `__tests__`), not a regression.

## Critical Issues (Fix Now)
1. XSS via `dangerouslySetInnerHTML` — `src/components/create/content-preview-modal.tsx:83` — unsanitized AI/user HTML — wrap in `DOMPurify.sanitize()`.
2. `@tanstack/react-query` missing from dependencies — `package.json:100` — imported by ~52 files; production build cannot resolve it — `npm i @tanstack/react-query@^5`.
3. TypeScript build gate unverified — repo-wide — earlier reports show ~43k `tsc` errors, likely mostly from #2 — install deps, run `npm run typecheck`, triage.
4. Public `/api/brands(.*)` — `src/middleware.ts:39,72` — brands API bypasses middleware auth — confirm every handler enforces auth/tenant scoping or narrow the pattern.
5. Missing input validation — `src/app/api/**/route.ts` — ~195 routes show no Zod usage (includes public ones such as `webhooks/*`, `generate`, `jobs`) — add schemas, starting with public routes.
6. Dual auth (Supabase + Clerk) — `src/lib/auth/*`, `src/middleware.ts` — inconsistent coverage; CLAUDE.md says Clerk — pick one.
7. Type-safety violations — 184 `: any` + 83 `as any` — violates "zero any" rule — use `unknown` + guards.

## Warnings (Fix Soon)
1. God files — `src/lib/graphql/schema.ts` (2,284), `src/app/dashboard/brands/page.tsx` (1,506), `src/lib/db/queries/competitor-queries.ts` (1,370).
2. 571 raw console.error/warn — use `src/lib/logger.ts`.
3. No React.memo on heavy dashboards/list items.
4. 40 backdrop-blur uses — glassmorphism should be modals only.
5. Off-palette `bg-gray/zinc/neutral` and pure black backgrounds — migrate to design tokens.
6. Duplicate Google AI SDKs — `@google/genai` and `@google/generative-ai`.
7. `src/components/landing/faq-section.tsx:109` `dangerouslySetInnerHTML` — confirm content is static.
8. `next` / `eslint-config-next` version mismatch.

## Suggestions
1. Replace raw `<img>` with `next/image` where feasible (23 occurrences).
2. Resolve TODO/FIXME markers.
3. Run Playwright e2e in CI and gate `feature_list.json` updates on results.
4. Move puppeteer deps to the worker-only image (`Dockerfile.worker`).
5. Declare a version policy for Next/React Query and enforce with CI.

## Quick Wins (< 30 min each)
- [ ] `npm i @tanstack/react-query@^5`
- [ ] DOMPurify in `content-preview-modal.tsx`
- [ ] Align `eslint-config-next` with `next`
- [ ] Drop one of the two Google AI SDKs
- [ ] Narrow `/api/brands(.*)` public pattern

## Feature Progress
- Total: 205 | Passing: 205 (100%, self-reported/unverified) | Failing: 0
- Next priority: verify features via tsc/vitest/Playwright rather than new features; fix critical issues first.

## Recommended Roadmap
1. This week: critical items 1, 2, 4; re-run typecheck and vitest with deps installed.
2. Next 2 weeks: Zod validation on public routes, auth consolidation, logger migration.
3. Ongoing: remove `any`, split god files, design-system cleanup.
