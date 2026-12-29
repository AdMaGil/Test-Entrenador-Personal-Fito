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
