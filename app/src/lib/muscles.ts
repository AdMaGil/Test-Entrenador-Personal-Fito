// Grupos musculares implicados en una sesión, estimados a partir de las
// categorías de ejercicio (FIT «exercise_category») que registra el reloj.
// Es una estimación de qué músculos entran en juego, NO una medida de cuánto
// trabajó cada uno: el archivo del reloj no trae series ni cargas por ejercicio.

export type Muscle =
  | "pecho" | "hombros" | "biceps" | "triceps" | "antebrazos" | "abdominales" | "oblicuos"
  | "trapecio" | "dorsales" | "espalda_baja" | "gluteos" | "cuadriceps" | "isquios" | "gemelos";

export const MUSCLE_LABEL: Record<Muscle, string> = {
  pecho: "Pecho", hombros: "Hombros", biceps: "Bíceps", triceps: "Tríceps", antebrazos: "Antebrazos",
  abdominales: "Abdominales", oblicuos: "Oblicuos", trapecio: "Trapecio", dorsales: "Dorsales",
  espalda_baja: "Espalda baja", gluteos: "Glúteos", cuadriceps: "Cuádriceps", isquios: "Isquiotibiales", gemelos: "Gemelos",
};

const ALL: Muscle[] = ["pecho", "hombros", "biceps", "triceps", "abdominales", "trapecio", "dorsales", "espalda_baja", "gluteos", "cuadriceps", "isquios", "gemelos"];

/** Categoría FIT → músculos principales. Las que no implican un grupo concreto (cardio, calentamiento…) no figuran. */
export const CATEGORY_MUSCLES: Record<number, Muscle[]> = {
  0: ["pecho", "hombros", "triceps"],            // bench_press
  1: ["gemelos"],                                // calf_raise
  3: ["antebrazos", "trapecio", "abdominales"],  // carry
  4: ["oblicuos", "hombros"],                    // chop
  5: ["abdominales", "oblicuos"],                // core
  6: ["abdominales"],                            // crunch
  7: ["biceps", "antebrazos"],                   // curl
  8: ["espalda_baja", "gluteos", "isquios", "trapecio"], // deadlift
  9: ["pecho", "hombros"],                       // flye
  10: ["gluteos", "isquios"],                    // hip_raise
  11: ["gluteos"],                               // hip_stability
  12: ["gluteos", "isquios", "espalda_baja"],    // hip_swing
  13: ["espalda_baja", "gluteos"],               // hyperextension
  14: ["hombros"],                               // lateral_raise
  15: ["isquios"],                               // leg_curl
  16: ["abdominales"],                           // leg_raise
  17: ["cuadriceps", "gluteos", "isquios"],      // lunge
  18: ["cuadriceps", "gluteos", "espalda_baja", "trapecio", "hombros"], // olympic_lift
  19: ["abdominales", "oblicuos", "espalda_baja"], // plank
  20: ["cuadriceps", "gluteos", "gemelos"],      // plyo
  21: ["dorsales", "biceps"],                    // pull_up
  22: ["pecho", "hombros", "triceps"],           // push_up
  23: ["dorsales", "trapecio", "biceps"],        // row
  24: ["hombros", "triceps"],                    // shoulder_press
  25: ["hombros"],                               // shoulder_stability
  26: ["trapecio"],                              // shrug
  27: ["abdominales"],                           // sit_up
  28: ["cuadriceps", "gluteos", "isquios"],      // squat
  29: ALL,                                       // total_body
  30: ["triceps"],                               // triceps_extension
  32: ["cuadriceps", "isquios", "gemelos"],      // run
  33: ["cuadriceps", "gluteos", "gemelos"],      // bike
  38: ["hombros", "antebrazos", "abdominales"],  // battle_rope
  39: ["cuadriceps", "gluteos"],                 // elliptical
  40: ["cuadriceps", "gluteos", "gemelos"],      // floor_climb
  41: ["cuadriceps", "gluteos", "gemelos"],      // indoor_bike
  42: ["dorsales", "cuadriceps", "biceps"],      // indoor_row
  43: ["gemelos", "cuadriceps"],                 // ladder
  44: ["espalda_baja", "gluteos", "hombros"],    // sandbag
  45: ["cuadriceps", "gluteos", "gemelos"],      // sled
  46: ["hombros", "dorsales", "abdominales", "antebrazos"], // sledge_hammer
  47: ["cuadriceps", "gluteos"],                 // stair_stepper
  49: ["pecho", "dorsales", "biceps", "abdominales"], // suspension
  50: ["espalda_baja", "gluteos", "cuadriceps", "hombros"], // tire
  52: ["cuadriceps", "isquios", "gemelos"],      // run_indoor
  53: ["cuadriceps", "gluteos", "gemelos"],      // bike_outdoor
};

/** Cuántas categorías de la sesión implican cada músculo (para dos niveles de sombreado). */
export function musclesFromCategories(categories: number[] | null | undefined): Map<Muscle, number> {
  const out = new Map<Muscle, number>();
  for (const c of new Set(categories ?? [])) {
    for (const m of CATEGORY_MUSCLES[c] ?? []) out.set(m, (out.get(m) ?? 0) + 1);
  }
  return out;
}

// ---------------------------------------------------------------------
// Músculos a partir del NOMBRE de los ejercicios (texto del WOD)
// ---------------------------------------------------------------------
type Rule = { re: RegExp; primary: Muscle[]; secondary: Muscle[] };

/** Orden importante: gana la primera regla que encaja (de lo específico a lo general). */
const NAME_RULES: Rule[] = [
  { re: /wall ?ball/, primary: ["cuadriceps", "gluteos", "hombros"], secondary: ["triceps", "abdominales"] },
  { re: /thruster/, primary: ["cuadriceps", "gluteos", "hombros"], secondary: ["triceps", "abdominales"] },
  { re: /lunge|zancada/, primary: ["cuadriceps", "gluteos"], secondary: ["isquios", "gemelos"] },
  { re: /farmer|carry|acarreo|granjero/, primary: ["antebrazos", "trapecio", "abdominales"], secondary: ["hombros", "gluteos", "oblicuos"] },
  { re: /deadlift|peso muerto/, primary: ["gluteos", "isquios", "espalda_baja"], secondary: ["trapecio", "antebrazos", "cuadriceps"] },
  { re: /swing/, primary: ["gluteos", "isquios", "espalda_baja"], secondary: ["hombros", "abdominales", "antebrazos"] },
  { re: /snatch|clean|arranque|cargada/, primary: ["cuadriceps", "gluteos", "trapecio", "hombros"], secondary: ["espalda_baja", "isquios", "antebrazos"] },
  { re: /squat|sentadilla/, primary: ["cuadriceps", "gluteos"], secondary: ["isquios", "espalda_baja", "abdominales"] },
  { re: /box jump|salto al caj|jump|salto/, primary: ["cuadriceps", "gluteos", "gemelos"], secondary: ["isquios"] },
  { re: /double ?under|comba|jump rope|skipping/, primary: ["gemelos"], secondary: ["antebrazos", "hombros"] },
  { re: /\brun\b|running|carrera|correr|trote|sprint/, primary: ["cuadriceps", "gluteos", "gemelos"], secondary: ["isquios", "abdominales"] },
  { re: /\brow\b|\bremo\b|\bski\b|skierg|rowing/, primary: ["dorsales", "trapecio"], secondary: ["biceps", "espalda_baja", "cuadriceps", "antebrazos"] },
  { re: /pull-?up|chin-?up|dominada|muscle-?up|rope climb|trepa/, primary: ["dorsales", "biceps"], secondary: ["trapecio", "antebrazos", "abdominales"] },
  { re: /toes? to bar|t2b|sit-?up|crunch|abs\b|v-?up|hollow|plank|plancha|abdominal/, primary: ["abdominales"], secondary: ["oblicuos"] },
  { re: /burpee/, primary: ["pecho", "triceps", "hombros", "cuadriceps"], secondary: ["abdominales", "gluteos"] },
  { re: /push-?up|flexion|fondo|\bdip\b/, primary: ["pecho", "triceps", "hombros"], secondary: ["abdominales"] },
  { re: /bench|press de banca/, primary: ["pecho"], secondary: ["triceps", "hombros"] },
  { re: /handstand|hspu|pino/, primary: ["hombros", "triceps"], secondary: ["trapecio", "abdominales"] },
  { re: /press|jerk|empuje/, primary: ["hombros", "triceps"], secondary: ["trapecio", "abdominales"] },
  { re: /curl/, primary: ["biceps"], secondary: ["antebrazos"] },
  { re: /hip thrust|puente de gl/, primary: ["gluteos"], secondary: ["isquios"] },
  { re: /sled|trineo|prowler/, primary: ["cuadriceps", "gluteos"], secondary: ["isquios", "gemelos"] },
  { re: /bike|assault|echo|bici|ciclo/, primary: ["cuadriceps", "gluteos"], secondary: ["gemelos", "isquios"] },
];

function normName(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

/**
 * Músculos a partir de los nombres de ejercicio de un WOD. Cada ejercicio suma 2 a sus músculos principales y 1 a los
 * secundarios; el resultado se reparte en 2 (muy implicado) y 1 (implicado) según el máximo de la sesión.
 * Los nombres sin regla (p. ej. «Machine») no cuentan.
 */
export function musclesFromExerciseNames(names: string[]): Map<Muscle, number> {
  const score = new Map<Muscle, number>();
  for (const n of names) {
    const key = normName(n);
    const rule = NAME_RULES.find((r) => r.re.test(key));
    if (!rule) continue;
    for (const m of rule.primary) score.set(m, (score.get(m) ?? 0) + 2);
    for (const m of rule.secondary) score.set(m, (score.get(m) ?? 0) + 1);
  }
  const max = Math.max(0, ...score.values());
  const cut = Math.max(2, max * 0.5);
  const out = new Map<Muscle, number>();
  for (const [m, v] of score) out.set(m, v >= cut ? 2 : 1);
  return out;
}
