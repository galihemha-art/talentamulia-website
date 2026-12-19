import { describe, expect, test } from "bun:test";
import { adsAllowed } from "./google-ads";

describe("Google Ads consent rules", () => {
  const consent = { accepted: true, recordedAt: "2026-12-11T00:00:00Z", noticeVersion: 1 };
  test("ads need their own explicit valid acceptance", () => {
    expect(adsAllowed(null, false)).toBe(false);
    expect(adsAllowed({ ...consent, accepted: false }, false)).toBe(false);
    expect(adsAllowed({ ...consent, recordedAt: "bad" }, false)).toBe(false);
    expect(adsAllowed(consent, false)).toBe(true);
  });
  test("Global Privacy Control overrides saved ad acceptance", () => {
    expect(adsAllowed(consent, true)).toBe(false);
  });
});
