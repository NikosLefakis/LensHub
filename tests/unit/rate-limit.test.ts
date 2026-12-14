import { beforeEach, describe, expect, it } from "vitest";
import { clientIp, isRateLimited, pruneRateLimits, resetRateLimits } from "@/lib/rate-limit";

const limit = { max: 3, windowMs: 1000 };

describe("isRateLimited", () => {
  beforeEach(resetRateLimits);

  it("allows up to max hits inside the window, then blocks", () => {
    expect([0, 1, 2].map((i) => isRateLimited("k", limit, 100 + i))).toEqual([false, false, false]);
    expect(isRateLimited("k", limit, 103)).toBe(true);
  });

  it("allows again once old hits leave the window", () => {
    for (let i = 0; i < 3; i++) isRateLimited("k", limit, 100);
    expect(isRateLimited("k", limit, 500)).toBe(true);
    expect(isRateLimited("k", limit, 1101)).toBe(false);
  });

  it("counts keys independently", () => {
    for (let i = 0; i < 3; i++) isRateLimited("a", limit, 100);
    expect(isRateLimited("a", limit, 101)).toBe(true);
    expect(isRateLimited("b", limit, 101)).toBe(false);
  });

  it("does not count blocked attempts against the user", () => {
    for (let i = 0; i < 10; i++) isRateLimited("k", limit, 100);
    expect(isRateLimited("k", limit, 1101)).toBe(false);
  });

  it("prunes idle keys", () => {
    isRateLimited("old", limit, 100);
    pruneRateLimits(1000, 5000);
    expect(isRateLimited("old", { max: 1, windowMs: 1000 }, 5001)).toBe(false);
  });
});

describe("clientIp", () => {
  it("uses the first forwarded address", () => {
    expect(clientIp(new Headers({ "x-forwarded-for": "1.2.3.4, 10.0.0.1" }))).toBe("1.2.3.4");
  });
  it("falls back to a constant when no proxy header exists", () => {
    expect(clientIp(new Headers())).toBe("local");
  });
});
