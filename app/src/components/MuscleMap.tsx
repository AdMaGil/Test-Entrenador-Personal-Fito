import { MUSCLE_LABEL, type Muscle } from "../lib/muscles";

// Lienzo de 200 × 340. Los músculos pares se dibujan una vez y se espejan en el eje x = 100.
type Part = { m: Muscle; mirror?: boolean } & ({ e: [cx: number, cy: number, rx: number, ry: number, rot?: number] } | { d: string });

const FRONT: Part[] = [
  { m: "hombros", mirror: true, e: [56, 78, 12, 14] },
  { m: "pecho", mirror: true, d: "M67 76 Q84 70 99 79 L99 104 Q82 111 67 101 Z" },
  { m: "biceps", mirror: true, e: [51, 108, 8, 20, 5] },
  { m: "antebrazos", mirror: true, e: [46, 150, 7, 22, 4] },
  { m: "oblicuos", mirror: true, d: "M72 106 L84 110 L84 168 Q75 158 72 138 Z" },
  { m: "abdominales", d: "M88 108 H112 V168 Q100 176 88 168 Z" },
  { m: "cuadriceps", mirror: true, e: [85, 226, 12.5, 40, -3] },
  { m: "gemelos", mirror: true, e: [83, 296, 9, 29] },
];
const BACK: Part[] = [
  { m: "trapecio", d: "M100 58 L80 72 L100 100 L120 72 Z" },
  { m: "hombros", mirror: true, e: [56, 78, 12, 14] },
  { m: "dorsales", mirror: true, d: "M72 84 L97 102 L97 142 Q80 140 73 112 Z" },
  { m: "triceps", mirror: true, e: [51, 108, 8, 20, 5] },
  { m: "antebrazos", mirror: true, e: [46, 150, 7, 22, 4] },
  { m: "espalda_baja", d: "M88 144 H112 V172 Q100 178 88 172 Z" },
  { m: "gluteos", mirror: true, e: [86, 192, 14, 16] },
  { m: "isquios", mirror: true, e: [85, 244, 12, 32, -3] },
  { m: "gemelos", mirror: true, e: [83, 296, 9, 29] },
];

type Level = 0 | 1 | 2;

function Shape({ p, fill }: { p: Part; fill: string }) {
  const draw = (flip: boolean) => {
    const t = flip ? "translate(200 0) scale(-1 1)" : undefined;
    if ("e" in p) {
      const [cx, cy, rx, ry, rot] = p.e;
      return <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={fill} transform={[t, rot ? `rotate(${rot} ${cx} ${cy})` : ""].filter(Boolean).join(" ") || undefined} />;
    }
    return <path d={p.d} fill={fill} transform={t} />;
  };
  return <>{draw(false)}{p.mirror ? draw(true) : null}</>;
}

function Figure({ parts, level, title }: { parts: Part[]; level: (m: Muscle) => Level; title: string }) {
  const fillOf = (m: Muscle) => {
    const l = level(m);
    return l === 2 ? "var(--accent)" : l === 1 ? "color-mix(in srgb, var(--accent) 60%, transparent)" : "var(--surface-3)";
  };
  return (
    <svg viewBox="0 0 200 340" role="img" aria-label={title} className="muscle-fig">
      <g fill="var(--surface-2)" stroke="var(--line-strong)" strokeWidth="1">
        <ellipse cx="100" cy="28" rx="15" ry="19" />
        <rect x="91" y="44" width="18" height="16" rx="6" />
        <path d="M60 72 Q100 56 140 72 L134 130 Q132 176 128 196 L72 196 Q68 176 66 130 Z" />
        <ellipse cx="100" cy="198" rx="30" ry="16" />
        <path d="M70 204 L98 204 L95 332 L74 332 Z" />
        <path d="M130 204 L102 204 L105 332 L126 332 Z" />
        <path d="M44 84 L62 88 L58 178 L40 178 Z" />
        <path d="M156 84 L138 88 L142 178 L160 178 Z" />
      </g>
      {parts.map((p, i) => <Shape key={i} p={p} fill={fillOf(p.m)} />)}
    </svg>
  );
}

/** Silueta delantera y trasera con los grupos musculares implicados resaltados (más intenso = más categorías de ejercicio lo implican). */
export function MuscleMap({ muscles }: { muscles: Map<Muscle, number> }) {
  const level = (m: Muscle): Level => { const n = muscles.get(m) ?? 0; return n >= 2 ? 2 : n === 1 ? 1 : 0; };
  const worked = [...muscles.entries()].sort((a, b) => b[1] - a[1]);
  return (
    <div className="stack" style={{ gap: 12 }}>
      <div className="muscle-figs">
        <Figure parts={FRONT} level={level} title="Vista frontal con los músculos implicados resaltados" />
        <Figure parts={BACK} level={level} title="Vista trasera con los músculos implicados resaltados" />
      </div>
      <div className="row" style={{ gap: 6 }}>
        {worked.map(([m]) => <span key={m} className="chip">{MUSCLE_LABEL[m]}</span>)}
      </div>
    </div>
  );
}
