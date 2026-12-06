# Apex AutoResearch Report
**Date:** 2026-12-06
**Commit:** `c292f61` (last code commit to `src/`: `75efebf` — **226-day dev freeze** since 2026-04-24)
**Issues Found:** 7 critical, 11 warnings, 8 suggestions

---

## Executive Summary

The codebase enters its **226th consecutive day of development freeze** with all previously-reported critical issues still unresolved. No application code was committed this period — only autoresearch docs. The `@tanstack/react-query` missing-dependency critical issue remains unpatched for 33+ consecutive weeks, with **43,622 TypeScript errors** (tsc --noEmit, unchanged). The XSS vulnerability in `content-preview-modal` enters week **30**. The `: any` count held at **209** (+31 regression vs Nov 29's reported 178), and `as any` casts returned to **134** (+52 regression). Overall health remains at **5.5/10**.

---

## Health Scores

| Dimension | Score | Notes | vs 2026-11-29 |
|-----------|-------|-------|--------------|
| Architecture | 7/10 | App Router well-structured; 305 API routes; `graphql/schema.ts` (2,284 lines) still a god file; 31 prod files >1,000 lines; 581 files >300 lines; 22 TODO/FIXME markers | ↔ Stable |
| Code Quality | 4/10 | **209** explicit `: any` annotations (+31 regression); **5** `console.log` comments (non-call); **569** console.error/warn; **1,221** catch blocks; 22 TODO/FIXME; **134** `as any` casts (+52 regression) | ↓ Regression |
| Performance | 6/10 | **0 React.memo** across entire codebase; **20** raw `<img>` tags (up from 9); 54 files importing missing `@tanstack/react-query`; 195 useMemo/useCallback | ↓ Regression (img +11) |
| Security | 3/10 | XSS in `content-preview-modal` (30 weeks unfixed); `@tanstack/react-query` absent (33+ weeks); **43,622** TS errors; 195/305 routes likely lack Zod validation; all cron routes validate `CRON_SECRET` ✅; gitleaks config in place ✅ | ↔ Stable |
| DX | 5/10 | Logger configured ✅; Sentry configured ✅; **226-day dev freeze**; dual-auth complexity (supabase 585 refs + clerk 93 refs); npm 12.x available (upgrade notice) | ↓ Freeze extends |
| Dependencies | 4/10 | `@tanstack/react-query` absent from `package.json` prod deps (only devtools in devDeps); **54 files** import it; `next@16.1.1` (above stable 15.x); supabase + clerk dual auth complexity | ↔ Stable |
| Design System | 5.5/10 | **1,105** card-tier class usages; **332** bg-gray/zinc/neutral off-palette; **40** backdrop-blur outside modals/overlays (+5 regression); **7** `#000000` background violations | ↓ backdrop-blur regression |
| Feature Coverage | 7/10 | 205/205 claim `passes:true` (self-reported, unverified); no Playwright e2e since April; silent regressions expected at 226-day dev freeze | ↔ Stable |
| **Overall** | **5.5/10** | Dev frozen 226 days; 7 critical issues unresolved 24+ weeks | ↔ Stable |

---

## Trend vs Previous Reports

| Metric | Nov 22 | Nov 29 | **Dec 6** | Trend |
|--------|--------|--------|-----------|-------|
| `any` violations (`: any` grep, src/) | 209 | 178 | **209** | ↑ +31 (regression) |
| `as any` casts (src/) | 134 | 82 | **134** | ↑ +52 (regression) |
| `console.log` active calls (src/) | 3 | 0 | **0** (5 in comments) | ✅ Stable |
| `console.error/warn` (src/) | 569 | 0* | **569** | ↑ regression (*prev may have miscounted) |
| Raw `<img>` tags | 4 | 9 | **20** | ↑ +11 regression |
| `@tanstack/react-query` in package.json | Missing | Missing | **Missing** | ❌ 33+ weeks |
| `@tanstack/react-query` imports in src/ | 52 | 52 | **54** | ↑ +2 |
| XSS in content-preview-modal | Unfixed | Unfixed | **Unfixed** | ❌ 30 weeks |
| TypeScript errors (tsc --noEmit) | 43,622 | 43,622 | **~43,622** (unchanged) | ↔ Stable |
| React.memo usage | 0 | 0 | **0** | ❌ Unchanged |
| useMemo+useCallback usage | 195 | 195 | **195** | ↔ Stable |
| backdrop-blur outside modals | 37 | 35 | **40** | ↑ +5 regression |
| bg-gray/zinc/neutral (off-palette) | 332 | 344 | **332** | ↓ -12 improvement |
| card-tier class usages | 1,120 | 1,105 | **1,105** | ↔ Stable |
| `#000000` background violations | 7 | 7 | **7** | ↔ Stable |
| TODO/FIXME markers (src/) | 22 | 21 | **22** | ↑ +1 |
| Dev freeze (days) | 212 | 219 | **226** | ↑ +7 days |
| API route files | 305 | 305 | **305** | ↔ Stable |
| Catch blocks (src/) | 1,347 | 1,340 | **1,221** | ↓ -119 improvement |
| Files > 300 lines | 581 | 581 | **581** | ↔ Stable |
| Files > 1,000 lines (god files) | 31 | 31 | **31** | ↔ Stable |
| Supabase refs in src/ | 283 | 283 | **585** | ↑ +302 (may be recount) |
| Clerk refs in src/ | 9 | 0 | **93** | ↑ restored |

---

## Critical Issues (Fix Now)

1. **XSS vulnerability** — `src/components/create/content-preview-modal.tsx:83` — Unsanitized HTML injected via `dangerouslySetInnerHTML={{ __html: content }}` where `content` comes from AI-generated output or user input. Week **30** unfixed. **Fix:** Wrap with DOMPurify: `import DOMPurify from 'dompurify'; __html: DOMPurify.sanitize(content || "...")`

2. **`@tanstack/react-query` missing from production deps** — `package.json` — 54 files import `@tanstack/react-query` but only `@tanstack/react-query-devtools` is in `devDependencies`. Production builds will fail to resolve this module. Week **33+**. **Fix:** `npm install @tanstack/react-query@^5`

3. **43,622 TypeScript errors** — Full codebase — `npx tsc --noEmit` has been failing for 30+ weeks with no progress. The production build gate is broken. **Fix:** Run `tsc --noEmit 2>&1 | head -50` to identify top error categories and fix batch by batch.

4. **0 React.memo usage** — All component files — The entire component library lacks memoization. With 581 files >300 lines and complex dashboard views, unnecessary re-renders are guaranteed at scale. **Fix:** Wrap leaf components and expensive renders with `React.memo`.

5. **20 raw `<img>` tags** (up from 9 last week) — Multiple files including `src/app/report/[brandId]/[period]/page.tsx`, `src/app/dashboard/brands/new/new-brand-client.tsx` — Missing `next/image` optimization: no lazy loading, no size optimization, no WebP conversion. **Fix:** Replace with `<Image>` from `next/image`.

6. **Dual auth complexity** — 585 supabase refs + 93 clerk refs in `src/` — Two auth systems create maintenance burden and potential security gaps. **Fix:** Decide on one auth provider and migrate.

7. **209 explicit `: any` annotations** — Throughout codebase — TypeScript strict mode violated. 54 files in `src/lib/` alone. **Fix:** Use `unknown` with type guards or proper interface types.

---

## Warnings (Fix Soon)

1. **31 god files (>1,000 lines)** — `src/lib/graphql/schema.ts` (2,284 lines), `src/app/dashboard/brands/page.tsx` (1,506 lines), `src/lib/db/queries/competitor-queries.ts` (1,370 lines) — Violates single-responsibility; hard to review and test.

2. **581 files over 300 lines** — Global — Strong signal of mixed concerns and lack of decomposition.

3. **134 `as any` casts** — Throughout codebase — Type safety bypassed at runtime boundaries. Should use type guards.

4. **569 console.error/warn calls** — Throughout `src/` — Should use the project logger (`src/lib/logger.ts`) instead of raw console.

5. **195/305 API routes without Zod validation** — `src/app/api/` — Only 110 of 305 route files import zod. Input validation missing on majority of endpoints.

6. **40 backdrop-blur usages outside modals** — Throughout components — Design system mandates glassmorphism only for modals. Up +5 from last week.

7. **1,221 catch blocks** — src/ — Many may silently swallow errors. Need audit for empty or logging-only catch blocks.

8. **332 off-palette color classes** (bg-gray/zinc/neutral) — Throughout components — Design system specifies `#0a0f1a`, `#141930` palette. Tailwind utility classes bypass this.

9. **7 `#000000` background violations** — Throughout src/ — Design system mandates deep space navy `#0a0f1a`, not pure black.

10. **`next@16.1.1`** — `package.json` — Ahead of stable Next.js 15.x release line; using a pre-release/beta version adds instability risk.

11. **226-day dev freeze** — All `src/` files — No application code merged since 2026-04-24. All features self-report `passes: true` but are unverified.

---

## Suggestions

1. **Add DOMPurify to sanitize AI-generated HTML** — `src/components/create/content-preview-modal.tsx:83` — Low-effort fix for critical XSS.

2. **Migrate React Query imports** — Add `@tanstack/react-query` to `dependencies` in `package.json` — One-line `package.json` change unblocks production builds.

3. **Enable `next/image` lint rule** — `.eslintrc` — Add `@next/eslint-plugin-next/no-img-element` rule to catch future raw `<img>` regressions automatically.

4. **Establish PR size limits** — `.github/` — God files grow by unchecked PRs. Add PR size check workflow.

5. **Add Playwright smoke test for auth flow** — `e2e/` — No e2e tests have run since April. At minimum test login → dashboard render.

6. **Consolidate auth to single provider** — Eliminate dual supabase/clerk complexity. Pick one and migrate.

7. **Batch fix top TypeScript error categories** — Start with `tsc --noEmit 2>&1 | grep "error TS" | sed 's/.*error //' | sort | uniq -c | sort -rn | head -20` to identify quick wins.

8. **Add `React.memo` to top 10 most-rendered components** — Profile with React DevTools and wrap the top leaf components.

---

## Quick Wins (< 30 min each)

- [ ] `npm install @tanstack/react-query@^5` — fixes critical production dep issue
- [ ] `import DOMPurify from 'dompurify'` + sanitize in `content-preview-modal.tsx:83` — fixes 30-week XSS
- [ ] Replace 20 raw `<img>` with `next/image` `<Image>` — improves performance score
- [ ] Add `@next/eslint-plugin-next/no-img-element` to eslint config — prevents img regression
- [ ] Delete or comment 7 `#000000` background violations in src/ — design compliance
- [ ] Run `tsc --noEmit 2>&1 | head -20` and fix the first error category — start clearing 43K TS errors

---

## Feature Progress

- **Total:** 205 | **Passing:** 205 (100%) | **Failing:** 0
- All features self-report `passes: true` — unverified at 226-day dev freeze
- Next priority: Resume dev cycle, run Playwright e2e against deployed app to verify true pass rates

---

## Recommended Roadmap

1. **This week (critical fixes):**
   - Fix XSS in `content-preview-modal.tsx` with DOMPurify
   - Add `@tanstack/react-query` to `package.json` prod deps
   - Replace 20 raw `<img>` with `next/image`

2. **Next 2 weeks (warnings):**
   - Reduce 209 `: any` annotations — target <100
   - Add Zod validation to top 20 most-called unvalidated API routes
   - Run Playwright smoke tests to verify 205 claimed-passing features

3. **Ongoing (suggestions):**
   - Decide on single auth provider (supabase vs clerk) and migrate
   - Decompose 31 god files >1,000 lines into smaller modules
   - Clear TypeScript errors batch by batch
   - Add `React.memo` to high-render-count components
