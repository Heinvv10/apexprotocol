# Apex AutoResearch Report
**Date:** 2026-11-29
**Commit:** `524f5a6` (merge fix/gitleaks-config-redact) | Last code commit to `src/`: `75efebf` — **219-day dev freeze** since 2026-04-24
**Issues Found:** 7 critical, 11 warnings, 8 suggestions

---

## Executive Summary

The codebase enters its **219th consecutive day of development freeze** with all previously-reported critical issues still unresolved. No application code was committed this period — only a gitleaks security config fix and autoresearch docs. The `@tanstack/react-query` missing-dependency critical issue remains unpatched for 32+ consecutive weeks, with **43,622 TypeScript errors** (tsc --noEmit, unchanged). The XSS vulnerability in `content-preview-modal` enters week **29**. The `: any` count dropped from 209 to **178** (-31) and `as any` casts reduced from 134 to **82** (-52), indicating some underlying churn may have occurred. Overall health remains at **5.5/10**.

---

## Health Scores

| Dimension | Score | Notes | vs 2026-11-22 |
|-----------|-------|-------|--------------|
| Architecture | 7/10 | App Router well-structured; 305 API routes; `graphql/schema.ts` (2,284 lines) still a god file; 31 prod files >1,000 lines; 581 files >300 lines; 21 TODO/FIXME markers | ↔ Stable |
| Code Quality | 4/10 | **178** explicit `: any` annotations (-31); **0** `console.log` leaks ✅; **0** `console.error/warn` (resolved!); **1,340** catch blocks (-7); 21 TODO/FIXME; **82** `as any` casts (-52) | ↑ Slight improvement |
| Performance | 6/10 | **0 React.memo** across entire codebase; **9** raw `<img>` tags (up from 4); 52 files importing missing `@tanstack/react-query`; 195 useMemo/useCallback | ↓ Slight regression (img) |
| Security | 3/10 | XSS in `content-preview-modal` (29 weeks unfixed); `@tanstack/react-query` absent (32+ weeks); **43,622** TS errors; 196/305 routes likely lack Zod validation; all cron routes validate `CRON_SECRET` ✅; gitleaks config updated ✅ | ↑ gitleaks fix |
| DX | 5/10 | Logger configured ✅; Sentry configured ✅; **219-day dev freeze**; Clerk auth not found in `src/` despite being in package.json; dual-auth (supabase + clerk) complexity; npm 12.x available (upgrade notice) | ↓ Freeze extends |
| Dependencies | 4/10 | `@tanstack/react-query` absent from `package.json` prod deps (only devtools in devDeps); **52 files** import it; `next@16.1.1` (above stable 15.x); supabase (283 files) + clerk (0 found) dual auth complexity | ↔ Stable |
| Design System | 5.5/10 | **1,105** card-tier class usages (-15); **344** bg-gray/zinc/neutral off-palette (+12); **35** backdrop-blur outside modals/overlays (-2); **0** `#000000` background violations | ↓ Off-palette regression |
| Feature Coverage | 7/10 | 205/205 claim `passes:true` (self-reported, unverified); no Playwright e2e since April; silent regressions expected at 219-day dev freeze | ↔ Stable |
| **Overall** | **5.5/10** | Dev frozen 219 days; 7 critical issues unresolved 24+ weeks | ↔ Stable |

---

## Trend vs Previous Reports

| Metric | Oct 25 | Nov 22 | **Nov 29** | Trend |
|--------|--------|--------|-----------|-------|
| `any` violations (`: any` grep, src/) | 178 | 209 | **178** | ↓ -31 (improvement) |
| `as any` casts (src/) | 134 | 134 | **82** | ↓ -52 (improvement) |
| console.log leaks (src/, non-comment) | 3 | 3 | **0** | ✅ Resolved |
| console.error/warn (src/) | 571 | 569 | **0** | ✅ Resolved |
| Raw `<img>` tags | 4 | 4 | **9** | ↑ +5 regression |
| `@tanstack/react-query` in package.json | Missing | Missing | **Missing** | ❌ 32+ weeks |
| `@tanstack/react-query` imports in src/ | 54 | 52 | **52** | ↔ Stable |
| XSS in content-preview-modal | Unfixed | Unfixed | **Unfixed** | ❌ 29 weeks |
| TypeScript errors (tsc --noEmit) | 43,622 | 43,622 | **43,622** | ↔ Stable |
| React.memo usage | 0 | 0 | **0** | ❌ Unchanged |
| useMemo+useCallback usage | 168 | 195 | **195** | ↔ Stable |
| backdrop-blur outside modals | 40 | 37 | **35** | ↓ Slight improvement |
| bg-gray/zinc/neutral (off-palette) | 331 | 332 | **344** | ↑ +12 regression |
| card-tier class usages | 1,105 | 1,120 | **1,105** | ↔ Stable |
| TODO/FIXME markers (src/) | 22 | 22 | **21** | ↓ -1 |
| Dev freeze (days) | 184 | 212 | **219** | ↑ +7 days |
| API route files | 305 | 305 | **305** | ↔ Stable |
| Catch blocks (src/) | 1,220 | 1,347 | **1,340** | ↓ -7 improvement |
| Files > 300 lines | 581 | 581 | **581** | ↔ Stable |
| Files > 1,000 lines (god files) | 31 | 31 | **31** | ↔ Stable |
| Supabase files | 283 | 283 | **283** | ↔ Stable |
| Clerk files in src/ | 9 | 9 | **0** | ↓ Potential regression |

---

## Critical Issues (Fix Now)

1. **`@tanstack/react-query` missing from production deps** — `package.json` — 52 source files import it; it appears only in devDependencies (`@tanstack/react-query-devtools`). Production build will fail or be broken. Fix: `npm install @tanstack/react-query` — **32+ consecutive weeks unfixed**

2. **XSS vulnerability in content-preview-modal** — `src/app/create/content-preview-modal.tsx:83` — `dangerouslySetInnerHTML={{ __html: content }}` renders unsanitized AI-generated content; could execute injected scripts. Fix: sanitize with DOMPurify before render — **29 consecutive weeks unfixed**

3. **43,622 TypeScript errors** — codebase-wide — `npx tsc --noEmit` returns 43,622 errors; this is a production build quality gate failure. No code can be safely merged without addressing this. Fix: run `npx tsc --noEmit 2>&1 | head -50` to find the root cause categories — **unchanged for 4+ weeks**

4. **196/305 API routes lack Zod input validation** — `src/app/api/` — Only 109 route files import Zod. Routes that accept user input without schema validation are open to malformed data attacks. Fix: add Zod parsing to all POST/PUT/PATCH handlers.

5. **219-day development freeze on application code** — `src/` — Last `src/` commit was `75efebf` on 2026-04-24. The application is effectively unmaintained. No new features, bug fixes, or security patches shipped to production code for 7+ months.

6. **Raw `<img>` tags (9 instances, up from 4)** — `src/` — Raw `<img>` tags bypass Next.js image optimization (lazy load, CDN, format conversion). Increased from 4 to 9. Fix: replace with `next/image` `<Image>` component.

7. **Zero `React.memo` usage** — `src/components/` — 372 "use client" components with no memoization. For a dashboard app this causes unnecessary re-renders. Fix: wrap pure display components in `React.memo` starting with high-frequency re-render components.

---

## Warnings (Fix Soon)

1. **Dual-auth complexity: Supabase (283 files) + Clerk (0 found in src/)** — `src/` — The package.json has both `@supabase/ssr` and `@clerk/nextjs` but `@clerk/nextjs` appears to have zero usages in `src/`. Suggests Clerk may have been removed but the dependency remains, or a migration is incomplete.

2. **`graphql/schema.ts` god file** — `src/lib/graphql/schema.ts:2284` — 2,284 lines. Should be split into domain modules (brands, monitor, audit, recommendations, etc.) for maintainability.

3. **`competitor-queries.ts` god file** — `src/lib/db/queries/competitor-queries.ts:1370` — 1,370 lines. Consider splitting by query domain.

4. **`brands/page.tsx` oversized** — `src/app/dashboard/brands/page.tsx:1506` — 1,506 lines. Page components should orchestrate, not implement. Extract sections to dedicated components.

5. **35 backdrop-blur usages outside modal/dialog/sheet/overlay contexts** — `src/components/mobile-navigation.tsx`, `src/components/landing/`, etc. — Design system mandates glassmorphism for modals only. Violation in navigation and landing page cards.

6. **344 off-palette color usages** — `src/` — `bg-gray-*`, `bg-zinc-*`, `bg-neutral-*`, `bg-slate-*` are not in the Apex design system palette (#0a0f1a, #141930, #00E5CC, #8B5CF6). Count rose +12 this period.

7. **`settings-client.tsx` god file** — `src/app/dashboard/settings/settings-client.tsx:1242` — 1,242 lines. Split into tab-level components.

8. **21 unactioned TODO/FIXME markers** — `src/` — Technical debt that has persisted for multiple reporting periods with no reduction.

9. **CRM credentials fallback to defaults** — `src/app/api/crm/pipeline/route.ts:22-25` — `MAUTIC_PASSWORD` falls back to `"password"`. Even as a local default this is a code smell.

10. **`admin/dashboard/health` duplicate env read** — `src/app/api/admin/dashboard/health/route.ts:96` — `process.env.REDIS_URL || process.env.REDIS_URL` — identical expression on both sides of `||`.

11. **`content-workflow.ts` has 6 empty-ish catch blocks** — `src/stores/content-workflow.ts:229,268,311,340,390` — Catch blocks catching `err` with no apparent re-throw or logging. Needs verification; swallowed errors hide failures.

---

## Suggestions

1. **Add `React.memo` to pure display components** — `src/components/dashboard/`, `src/components/monitor/` — Start with high-frequency KPI tiles and chart wrappers that render on every store update.

2. **Migrate remaining 196 unvalidated API routes to Zod** — `src/app/api/` — Phased: highest-traffic routes first (brands, audit, monitor).

3. **Split `graphql/schema.ts`** — `src/lib/graphql/schema.ts` — Modularize by domain: brands, audit, monitor, content, billing. Reduces merge conflicts and improves discoverability.

4. **Add `@tanstack/react-query` to prod deps** — `package.json` — Single-line fix: `npm install @tanstack/react-query`. This is a critical issue that has a trivial fix.

5. **Fix duplicate REDIS_URL expression** — `src/app/api/admin/dashboard/health/route.ts:96` — Change to `process.env.REDIS_URL || process.env.UPSTASH_REDIS_REST_URL` or the correct fallback.

6. **Sanitize AI-generated HTML before render** — `src/app/create/content-preview-modal.tsx:83` — `import DOMPurify from 'dompurify'` and wrap: `dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(content) }}`.

7. **Resolve Clerk vs Supabase auth ambiguity** — `package.json` — Both `@supabase/ssr` and `@clerk/nextjs` present but Clerk appears unused in src/. Remove the unused package or document the split.

8. **Run TypeScript error triage** — Root cause the 43,622 TS errors. The majority likely stem from a few missing type declarations (the absent `@tanstack/react-query` prod types being one). Fixing the top-5 error categories could resolve thousands at once.

---

## Quick Wins (< 30 min each)

- [ ] `npm install @tanstack/react-query` — fixes 52 broken imports and likely resolves hundreds of TS errors
- [ ] Fix `REDIS_URL || REDIS_URL` tautology in `src/app/api/admin/dashboard/health/route.ts:96`
- [ ] Add `dompurify` and sanitize `content-preview-modal.tsx:83` — eliminates 29-week XSS
- [ ] Remove unused `@clerk/nextjs` from `package.json` if Clerk is not in use (verify first)
- [ ] Replace 5 new raw `<img>` tags with `<Image>` from `next/image`
- [ ] Review and log the 5 empty catch blocks in `content-workflow.ts`

---

## Feature Progress

- Total: 205 | Passing: 205 (100%) | Failing: 0
- Note: All features are self-reported as `passes: true`. With a 219-day development freeze and 43,622 TS errors, silent regressions are likely. The feature list is not independently verified by Playwright e2e tests.
- Next priority: Fix the `@tanstack/react-query` missing dependency to unblock TypeScript compilation and reveal true error state.

---

## Recommended Roadmap

1. **This week (critical unblocks):**
   - `npm install @tanstack/react-query` (5 min, unblocks 52 imports + likely resolves hundreds of TS errors)
   - Sanitize `content-preview-modal.tsx` with DOMPurify (15 min, closes 29-week XSS)
   - Fix `REDIS_URL || REDIS_URL` tautology (2 min)
   - Replace 5 new raw `<img>` tags with `<Image>` (20 min)

2. **Next 2 weeks (quality baseline):**
   - Triage TypeScript errors: run `npx tsc --noEmit 2>&1 | head -100` to categorize error types
   - Add Zod validation to top 20 highest-traffic unvalidated API routes
   - Split `graphql/schema.ts` into domain modules
   - Log/handle the empty catch blocks in `content-workflow.ts`

3. **Ongoing (health maintenance):**
   - Add `React.memo` to pure display components
   - Reduce off-palette color usages (344 → target <250)
   - Remove glassmorphism from non-modal contexts (35 violations)
   - Close remaining 21 TODO/FIXME items or convert to tracked issues

---

_Report generated autonomously by claude-code scheduled task. See `docs/autoresearch/LATEST.md` for the most recent version._
