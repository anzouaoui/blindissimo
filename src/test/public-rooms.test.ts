import { describe, expect, it } from "vitest";
import { hasOpenSeat, MAX_MATCH_PLAYERS } from "@/lib/public-rooms";

describe("public rooms", () => {
  it("accepts a seventh player but closes the room at 8 participants", () => {
    expect(MAX_MATCH_PLAYERS).toBe(8);
    expect(hasOpenSeat(7)).toBe(true);
    expect(hasOpenSeat(8)).toBe(false);
    expect(hasOpenSeat(9)).toBe(false);
  });
});
