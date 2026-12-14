import { cn } from "@/lib/utils";
// Authored placeholder art per equipment kind, used until sellers upload photos.
const INK = "#231f20";
const CREAM = "#fff6e0";
const RED = "#e63946";

export type ArtKind = "body" | "lens" | "zoom" | "tripod" | "light" | "cage" | "card" | "battery";

const categoryArt: Record<string, ArtKind> = {
  lenses: "lens",
  tripods: "tripod",
  lighting: "light",
  "supports-and-rigs": "cage",
  "memory-cards-and-readers": "card",
  "batteries-and-chargers": "battery",
};

export function artKindFor(categorySlug: string, name: string): ArtKind {
  if (/zoom|70-200|24-70/i.test(name)) return "zoom";
  return categoryArt[categorySlug] ?? "body";
}

function LensFront({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return (
    <>
      <circle cx={cx} cy={cy} r={r} fill={INK} />
      <circle cx={cx} cy={cy} r={r * 0.82} fill="none" stroke={CREAM} strokeWidth="1.5" />
      <circle cx={cx} cy={cy} r={r * 0.66} fill={CREAM} opacity=".55" />
      <circle cx={cx} cy={cy} r={r * 0.46} fill={INK} />
      <circle cx={cx} cy={cy} r={r * 0.3} fill={RED} opacity=".85" />
      <path
        d={`M${cx - r * 0.5} ${cy - r * 0.15} A${r * 0.52} ${r * 0.52} 0 0 1 ${cx - r * 0.1} ${cy - r * 0.5}`}
        stroke="#fff" strokeWidth="2.5" fill="none" opacity=".7" strokeLinecap="round"
      />
    </>
  );
}

const shapes: Record<ArtKind, React.ReactNode> = {
  body: (
    <>
      <rect x="38" y="46" width="124" height="70" rx="10" fill={INK} />
      <path d="M78 46l8-14h28l8 14z" fill={INK} />
      <rect x="40" y="52" width="22" height="58" rx="8" fill={CREAM} opacity=".5" />
      <circle cx="142" cy="58" r="5" fill={RED} />
      <LensFront cx={100} cy={82} r={30} />
    </>
  ),
  lens: <LensFront cx={100} cy={75} r={54} />,
  zoom: (
    <>
      <rect x="30" y="50" width="120" height="50" rx="6" fill={INK} />
      <rect x="150" y="44" width="22" height="62" rx="5" fill={CREAM} />
      {[48, 58, 68, 78, 88].map((x) => (
        <rect key={x} x={x} y="50" width="3" height="50" fill={CREAM} opacity=".6" />
      ))}
      <rect x="108" y="50" width="14" height="50" fill={RED} opacity=".9" />
      <circle cx="172" cy="75" r="14" fill={INK} stroke={CREAM} strokeWidth="2" />
    </>
  ),
  tripod: (
    <>
      <rect x="84" y="24" width="32" height="12" rx="4" fill={INK} />
      <rect x="97" y="36" width="6" height="40" fill={INK} />
      <path d="M100 76L58 130M100 76L142 130M100 76L100 132" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <circle cx="100" cy="76" r="7" fill={RED} />
    </>
  ),
  light: (
    <>
      <rect x="46" y="30" width="108" height="64" rx="8" fill={INK} />
      <rect x="54" y="38" width="92" height="48" rx="4" fill="#fff" opacity=".92" />
      {Array.from({ length: 24 }, (_, i) => (
        <circle key={i} cx={62 + (i % 8) * 11} cy={48 + Math.floor(i / 8) * 14} r="2.6" fill={RED} opacity=".75" />
      ))}
      <rect x="97" y="94" width="6" height="30" fill={INK} />
      <path d="M100 124L78 140M100 124L122 140" stroke={INK} strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  card: (
    <>
      <path d="M62 34h58l22 22v66a6 6 0 0 1-6 6H62a6 6 0 0 1-6-6V40a6 6 0 0 1 6-6z" fill={INK} />
      {[70, 80, 90, 100, 110].map((x) => (
        <rect key={x} x={x} y="100" width="5" height="18" rx="1.5" fill={CREAM} opacity=".8" />
      ))}
      <rect x="68" y="48" width="46" height="30" rx="3" fill={CREAM} opacity=".55" />
      <circle cx="128" cy="46" r="4" fill={RED} />
    </>
  ),
  battery: (
    <>
      <rect x="54" y="44" width="92" height="64" rx="10" fill={INK} />
      <rect x="146" y="64" width="12" height="24" rx="3" fill={INK} />
      <rect x="62" y="52" width="76" height="48" rx="5" fill={CREAM} opacity=".4" />
      <path d="M104 56l-14 26h12l-6 18 18-28h-12z" fill={RED} />
    </>
  ),
  cage: (
    <>
      <rect x="52" y="40" width="96" height="64" rx="4" fill="none" stroke={INK} strokeWidth="6" />
      <rect x="62" y="52" width="76" height="40" rx="3" fill={CREAM} opacity=".45" />
      <rect x="28" y="64" width="26" height="8" rx="4" fill={INK} />
      <rect x="146" y="64" width="26" height="8" rx="4" fill={INK} />
      <circle cx="100" cy="40" r="5" fill={RED} />
    </>
  ),
};

export function ProductArt({ kind, className }: { kind: ArtKind; className?: string }) {
  return (
    <svg viewBox="0 0 200 150" aria-hidden className={cn("dark:[filter:invert(1)_hue-rotate(180deg)]", className)} preserveAspectRatio="xMidYMid meet">
      {shapes[kind]}
    </svg>
  );
}
