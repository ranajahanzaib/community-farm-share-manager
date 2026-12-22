import { expect, it } from "vitest";
import { pauseEligible } from "./harvest";
it("enforces notice, closure and seasonal limits", () => {
  const now = new Date("2026-01-01T00:00:00Z"),
    event = new Date("2026-01-10T00:00:00Z");
  expect(pauseEligible(event, now, 0, false)).toBe(true);
  expect(pauseEligible(event, now, 2, false)).toBe(false);
  expect(pauseEligible(event, now, 0, true)).toBe(false);
  expect(pauseEligible(now, now, 0, false)).toBe(false);
});
