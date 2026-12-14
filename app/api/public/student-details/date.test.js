import { describe, expect, test } from "bun:test";
import { datesMatch, isValidDate } from "./date";

describe("student lookup dates", () => {
  test("matches ISO and day-first dates with different separators", () => {
    expect(datesMatch("2002-01-15", "15/01/2002")).toBe(true);
    expect(datesMatch("15.1.2002", "2002/01/15")).toBe(true);
  });

  test("rejects incorrect and impossible dates", () => {
    expect(datesMatch("2002-01-15", "16/01/2002")).toBe(false);
    expect(isValidDate("31/02/2002")).toBe(false);
    expect(isValidDate("01/15/2002")).toBe(false);
    expect(isValidDate("not-a-date")).toBe(false);
  });
});
