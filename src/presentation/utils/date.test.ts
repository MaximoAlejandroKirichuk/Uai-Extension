import { describe, expect, it } from "vitest";
import { formatApiDate, parseApiDate } from "./date";

// The suite runs with TZ=America/Buenos_Aires (src/test/setup.ts), which is
// what makes the UTC-midnight bug observable: without the local parse,
// "2026-12-10" prints as 9 dic.
describe("formatApiDate", () => {
  it("keeps a date-only value on its own calendar day", () => {
    expect(formatApiDate("2026-12-10")).toBe("10 dic 2026");
  });

  it("keeps a date-only value that falls on the first of the month", () => {
    expect(formatApiDate("2027-01-01")).toBe("1 ene 2027");
  });

  it("formats an ISO value with a time in local time", () => {
    // 12:00Z is 09:00 in Buenos Aires, so the day does not move.
    expect(formatApiDate("2026-09-08T12:00:00.000Z")).toBe("8 sept 2026");
  });

  it("moves an ISO instant that falls on the previous local day", () => {
    // 01:00Z on the 10th is 22:00 on the 9th in Buenos Aires.
    expect(formatApiDate("2026-12-10T01:00:00.000Z")).toBe("9 dic 2026");
  });

  it("reports the missing value instead of a date", () => {
    expect(formatApiDate(null)).toBe("Fecha no disponible");
    expect(formatApiDate(undefined)).toBe("Fecha no disponible");
    expect(formatApiDate("")).toBe("Fecha no disponible");
  });

  it("reports an unparseable value instead of throwing", () => {
    expect(formatApiDate("manana")).toBe("Fecha no disponible");
  });
});

describe("parseApiDate", () => {
  it("builds a date-only value at local midnight", () => {
    const parsed = parseApiDate("2026-12-10");

    expect(parsed.getFullYear()).toBe(2026);
    expect(parsed.getMonth()).toBe(11);
    expect(parsed.getDate()).toBe(10);
    expect(parsed.getHours()).toBe(0);
  });

  it("leaves a value with a time to the platform parser", () => {
    expect(parseApiDate("2026-09-08T12:00:00.000Z").toISOString()).toBe(
      "2026-09-08T12:00:00.000Z"
    );
  });
});
