import { describe, expect, it } from "vitest";
import { assignWeeks, freshness, matchScore } from "./rules";
describe("freshness estimates", () => {
  it("prioritizes reported condition and usage", () => {
    expect(freshness(0, 7, "use-soon")).toBe("Use soon");
    expect(freshness(8, 7, "used")).toBe("Used");
  });
  it("uses remaining estimated storage time", () => {
    expect(freshness(3, 5, "good")).toBe("Use next");
    expect(freshness(0, 7, "good")).toBe("Keeps longer");
  });
});
it("alternates actual open pickups", () => {
  expect(
    assignWeeks(
      [
        { id: "a", closed: false },
        { id: "b", closed: true },
        { id: "c", closed: false },
      ],
      "a",
      "b",
    ),
  ).toEqual([
    { eventId: "a", userId: "a" },
    { eventId: "c", userId: "b" },
  ]);
});
it("ranks reciprocal local offers", () => {
  expect(
    matchScore(
      { offers: "kale", wants: "beets", location: "R" },
      { offers: "beets", wants: "kale", location: "R" },
    ),
  ).toBe(7);
});
