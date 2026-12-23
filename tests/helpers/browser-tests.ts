/**
 * Single definition of whether live-browser tests are skipped.
 *
 * These tests launch a real Chromium and query live sites, so they are skipped
 * by default (tests/setup.ts sets SKIP_BROWSER_TESTS to "true" when it is unset).
 * Run them with `npm run test:browser`, which sets a 10-minute test timeout.
 * If you opt in with SKIP_BROWSER_TESTS=false on another command (for example
 * `SKIP_BROWSER_TESTS=false npm run test:run`), also pass --testTimeout=600000,
 * otherwise the 5-second default cuts healthy live queries short.
 *
 * "false", "0" and an empty value run the tests. Anything else, including
 * "true", "1", an unknown value or no value at all, skips them.
 */
export function shouldSkipBrowserTests(value: string | undefined): boolean {
  if (value === undefined) return true;
  return !["", "0", "false"].includes(value.trim().toLowerCase());
}

// Vitest runs setup files before it imports a test file, so the default from
// tests/setup.ts and any .env value are already in place here.
export const skipBrowserTests = shouldSkipBrowserTests(process.env.SKIP_BROWSER_TESTS);
