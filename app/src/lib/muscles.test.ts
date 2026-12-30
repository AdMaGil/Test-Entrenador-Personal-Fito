import { describe, expect, it } from "vitest";
import { musclesFromCategories } from "./muscles";

describe("musclesFromCategories", () => {
  it("devuelve vacío sin categorías o con categorías sin músculo asociado", () => {
    expect(musclesFromCategories(null).size).toBe(0);
    expect(musclesFromCategories([]).size).toBe(0);
    expect(musclesFromCategories([2, 31, 65534]).size).toBe(0);
  });
  it("cuenta cuántas categorías implican cada músculo y no duplica categorías repetidas", () => {
    const m = musclesFromCategories([28, 8, 28]);
    expect(m.get("cuadriceps")).toBe(1);
    expect(m.get("gluteos")).toBe(2);
    expect(m.get("isquios")).toBe(2);
    expect(m.get("pecho")).toBeUndefined();
  });
  it("remo (23) y curl (7) implican dorsales y bíceps", () => {
    const m = musclesFromCategories([23, 65534, 7]);
    expect(m.get("biceps")).toBe(2);
    expect(m.has("dorsales")).toBe(true);
  });
});

import { musclesFromExerciseNames } from "./muscles";

describe("músculos por nombre de ejercicio", () => {
  const wod = ["Reverse lunge", "Squat hold", "Run", "Farmer carry", "Sandbag walking lunge", "Row/ski", "Wall ball", "Machine"];
  it("marca piernas como muy implicadas y espalda/hombros como implicados", () => {
    const m = musclesFromExerciseNames(wod);
    expect(m.get("cuadriceps")).toBe(2);
    expect(m.get("gluteos")).toBe(2);
    expect(m.get("antebrazos")).toBe(1);
    expect(m.get("hombros")).toBeGreaterThanOrEqual(1);
    expect(m.get("pecho")).toBeUndefined();
  });
  it("ignora nombres desconocidos", () => {
    expect(musclesFromExerciseNames(["Machine", "xyz"]).size).toBe(0);
  });
});

import { musclesFromWodItems } from "./muscles";

describe("músculos ponderados por volumen", () => {
  const rounds = (n: number, items: [string, string, number][]) => items.map(([nombre, tipo, valor]) => ({ nombre, tipo, valor, rondas: n }));
  const wod = [
    ...rounds(3, [["Machine", "segundos", 60], ["Reverse lunge", "reps", 20], ["Squat hold", "segundos", 30], ["Run", "metros", 100]]),
    ...rounds(3, [["Run", "metros", 500], ["Farmer carry", "metros", 50], ["Run", "metros", 400], ["Sandbag walking lunge", "metros", 30], ["Run", "metros", 300], ["Row/ski", "metros", 300]]),
    { nombre: "Wall ball", tipo: "reps", valor: 80, rondas: 1 },
  ];
  it("destaca piernas y espalda, y deja fuera lo marginal", () => {
    const m = musclesFromWodItems(wod);
    expect(m.get("cuadriceps")).toBe(2);
    expect(m.get("hombros")).toBe(2);   // 80 wall balls
    expect(m.get("trapecio")).toBe(2);  // farmer carry
    expect(m.get("antebrazos")).toBe(2);
    expect(m.get("dorsales")).toBeGreaterThanOrEqual(1);
    expect(m.get("pecho")).toBeUndefined();
    expect(m.get("biceps")).toBeUndefined();
    expect(m.get("triceps")).toBeUndefined();
  });
});
