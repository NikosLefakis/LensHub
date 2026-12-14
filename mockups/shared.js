// Shared mock data and authored SVG product art for the LensHub direction mockups.
window.LH = {
  items: [
    { name: "Mirrorless body 24MP", cat: "Mirrorless", type: "sale", price: "1.290 €", art: "body", city: "Αθήνα" },
    { name: "Φακός 50mm f/1.8", cat: "Φακοί", type: "sale", price: "199 €", art: "lens", city: "Θεσσαλονίκη" },
    { name: "Carbon τρίποδο ταξιδιού", cat: "Τρίποδα", type: "rent", price: "15 €/ημέρα", art: "tripod", city: "Πάτρα" },
    { name: "LED panel kit δύο φώτων", cat: "Φωτισμός", type: "rent", price: "25 €/ημέρα", art: "light", city: "Αθήνα" },
    { name: "Zoom 70-200mm f/2.8", cat: "Φακοί", type: "trade", price: "Ανταλλαγή", art: "zoom", city: "Ηράκλειο" },
    { name: "Cinema cage και handles", cat: "Rigs", type: "sale", price: "89 €", art: "cage", city: "Βόλος" },
  ],
  typeLabel: { sale: "Πώληση", rent: "Ενοικίαση", trade: "Ανταλλαγή" },
  cats: ["Όλες", "DSLR", "Mirrorless", "Φακοί", "Τρίποδα", "Φωτισμός", "Rigs", "Κάρτες μνήμης", "Μπαταρίες"],
  // art(kind, {bg, fg, mid, accent}) -> svg string (viewBox 200x150)
  art(kind, c) {
    const f = c.fg, m = c.mid, a = c.accent;
    const lensFront = (cx, cy, r) => `
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}"/>
      <circle cx="${cx}" cy="${cy}" r="${r * 0.82}" fill="none" stroke="${m}" stroke-width="1.5"/>
      <circle cx="${cx}" cy="${cy}" r="${r * 0.66}" fill="${m}" opacity=".55"/>
      <circle cx="${cx}" cy="${cy}" r="${r * 0.46}" fill="${f}"/>
      <circle cx="${cx}" cy="${cy}" r="${r * 0.3}" fill="${a}" opacity=".85"/>
      <path d="M${cx - r * 0.5} ${cy - r * 0.15} A${r * 0.52} ${r * 0.52} 0 0 1 ${cx - r * 0.1} ${cy - r * 0.5}" stroke="#fff" stroke-width="2.5" fill="none" opacity=".7" stroke-linecap="round"/>`;
    const shapes = {
      body: `<rect x="38" y="46" width="124" height="70" rx="10" fill="${f}"/><path d="M78 46l8-14h28l8 14z" fill="${f}"/><rect x="40" y="52" width="22" height="58" rx="8" fill="${m}" opacity=".5"/><circle cx="142" cy="58" r="5" fill="${a}"/>${lensFront(100, 82, 30)}`,
      lens: lensFront(100, 75, 54),
      zoom: `<rect x="30" y="50" width="120" height="50" rx="6" fill="${f}"/><rect x="150" y="44" width="22" height="62" rx="5" fill="${m}"/>${[48,58,68,78,88].map(x=>`<rect x="${x}" y="50" width="3" height="50" fill="${m}" opacity=".6"/>`).join("")}<rect x="108" y="50" width="14" height="50" fill="${a}" opacity=".9"/><circle cx="172" cy="75" r="14" fill="${f}" stroke="${m}" stroke-width="2"/>`,
      tripod: `<rect x="84" y="24" width="32" height="12" rx="4" fill="${f}"/><rect x="97" y="36" width="6" height="40" fill="${f}"/><path d="M100 76L58 130M100 76L142 130M100 76L100 132" stroke="${f}" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="76" r="7" fill="${a}"/>`,
      light: `<rect x="46" y="30" width="108" height="64" rx="8" fill="${f}"/><rect x="54" y="38" width="92" height="48" rx="4" fill="#fff" opacity=".92"/>${Array.from({length:24},(_,i)=>`<circle cx="${62+(i%8)*11}" cy="${48+Math.floor(i/8)*14}" r="2.6" fill="${a}" opacity=".75"/>`).join("")}<rect x="97" y="94" width="6" height="30" fill="${f}"/><path d="M100 124L78 140M100 124L122 140" stroke="${f}" stroke-width="4" stroke-linecap="round"/>`,
      cage: `<rect x="52" y="40" width="96" height="64" rx="4" fill="none" stroke="${f}" stroke-width="6"/><rect x="62" y="52" width="76" height="40" rx="3" fill="${m}" opacity=".45"/><rect x="28" y="64" width="26" height="8" rx="4" fill="${f}"/><rect x="146" y="64" width="26" height="8" rx="4" fill="${f}"/><circle cx="100" cy="40" r="5" fill="${a}"/>`,
    };
    return `<svg viewBox="0 0 200 150" role="img" aria-label="${kind}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">${shapes[kind]}</svg>`;
  },
};
