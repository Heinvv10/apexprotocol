import { describe, it, expect } from "vitest";
import { shouldSkipBrowserTests } from "./browser-tests";

describe("shouldSkipBrowserTests", () => {
  it.each(["true", "1", "TRUE", "yes", undefined])("skips for %j", (value) => {
    expect(shouldSkipBrowserTests(value)).toBe(true);
  });

  it.each(["false", "0", "", "FALSE", " "])("runs for %j", (value) => {
    expect(shouldSkipBrowserTests(value)).toBe(false);
  });
});
