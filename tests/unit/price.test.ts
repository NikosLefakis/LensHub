import { describe, expect, it } from "vitest";
import { parseEuroToCents } from "@/lib/price";

describe("parseEuroToCents", () => {
  it.each([
    ["350,50", 35050],
    ["350.5", 35050],
    [" 99 ", 9900],
    ["0.01", 1],
    ["1000000", 100_000_000],
  ])("parses %s", (input, cents) => expect(parseEuroToCents(input)).toBe(cents));

  it.each(["", "abc", "0", "-5", "1000000.01", "1e9", "Infinity"])("rejects %s", (input) =>
    expect(parseEuroToCents(input)).toBeNull(),
  );
});
