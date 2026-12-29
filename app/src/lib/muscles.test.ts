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
