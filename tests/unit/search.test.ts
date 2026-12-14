import { describe, expect, it } from "vitest";
import { expandTerm, foldText, searchWords } from "@/lib/search";

describe("foldText", () => {
  it("lower-cases and removes Greek accents and final sigma", () => {
    expect(foldText("ΦΑΚΌΣ")).toBe("φακοσ");
    expect(foldText("τρίποδο")).toBe("τριποδο");
    expect(foldText("μπαταρίες")).toBe("μπαταριεσ");
  });
});

describe("expandTerm", () => {
  it("adds English synonyms for Greek stems", () => {
    expect(expandTerm("φακός")).toEqual(expect.arrayContaining(["φακοσ", "lens", "lenses"]));
    expect(expandTerm("τρίποδα")).toContain("tripod");
    expect(expandTerm("κάμερα")).toContain("mirrorless");
  });
  it("keeps unknown and English words as they are", () => {
    expect(expandTerm("Canon")).toEqual(["canon"]);
  });
});

describe("searchWords", () => {
  it("splits on whitespace and caps the number of words", () => {
    expect(searchWords("  φακός   50mm ")).toEqual(["φακοσ", "50mm"]);
    expect(searchWords("a b c d e f g h")).toHaveLength(6);
  });
});
