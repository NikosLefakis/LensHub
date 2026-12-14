import { describe, expect, it } from "vitest";
import { stripDemoPrefix } from "@/components/listing-card";
import { formatEuro } from "@/lib/utils";

describe("stripDemoPrefix", () => {
  it("removes the DEMO marker only at the start", () => {
    expect(stripDemoPrefix("DEMO Mirrorless body")).toBe("Mirrorless body");
    expect(stripDemoPrefix("My DEMO lens")).toBe("My DEMO lens");
  });
});

describe("formatEuro", () => {
  it("drops decimals for whole euros and keeps them otherwise", () => {
    expect(formatEuro(8900, "en-IE")).toBe("€89");
    expect(formatEuro(35050, "en-IE")).toBe("€350.50");
  });
});
