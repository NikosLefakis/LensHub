// Search helpers: Greek accent folding and Greek -> English category synonyms,
// because gear names and categories are stored in English while many users type Greek.
const GREEK_ACCENTED = "άέήίόύώϊϋΐΰς";
const GREEK_PLAIN = "αεηιουωιυιυσ";

export function foldText(text: string): string {
  return text.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "").replace(/ς/g, "σ");
}

// SQL twin of foldText for the stored side of the comparison (stored text is already lower-case Greek).
export const SQL_FOLD_FROM = GREEK_ACCENTED;
export const SQL_FOLD_TO = GREEK_PLAIN;

// Folded Greek stem -> English words that appear in names and category names.
const synonyms: [stem: string, english: string[]][] = [
  ["φακ", ["lens", "lenses"]],
  ["μηχαν", ["camera", "mirrorless", "dslr"]],
  ["καμερ", ["camera", "mirrorless", "dslr"]],
  ["σωμα", ["body"]],
  ["τριποδ", ["tripod"]],
  ["φωτισμ", ["light", "lighting"]],
  ["φως", ["light"]],
  ["φωτα", ["light"]],
  ["κλουβ", ["cage", "rig"]],
  ["στηριξ", ["rig", "support"]],
  ["καρτ", ["card", "memory"]],
  ["μνημ", ["memory", "card"]],
  ["μπαταρ", ["batter"]],
  ["φορτιστ", ["charger"]],
  ["τηλεχειρ", ["remote"]],
  ["λαβ", ["grip"]],
  ["προσαρμοσ", ["adapter"]],
  ["οπτικ", ["optic"]],
  ["σκοπευτρ", ["viewfinder"]],
];

// The word itself plus any English synonyms; every returned term is folded and lower-case.
export function expandTerm(word: string): string[] {
  const folded = foldText(word);
  const extra = synonyms.filter(([stem]) => folded.startsWith(stem)).flatMap(([, english]) => english);
  return [...new Set([folded, ...extra])];
}

export function searchWords(query: string): string[] {
  return foldText(query).split(/\s+/).filter(Boolean).slice(0, 6);
}
