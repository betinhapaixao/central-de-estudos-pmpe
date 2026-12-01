import { describe, expect, it } from "vitest";
import { summarize } from "./study-data";
describe("Resumo de estudos", () => {
  it("soma horas, questões corretas e incorretas sem misturar métricas", () => {
    expect(
      summarize([
        {
          id: 1,
          date: "2026-12-01",
          subject: "Português",
          minutes: 90,
          correct: 30,
          incorrect: 10,
        },
      ]),
    ).toEqual({ hours: 1.5, correct: 30, incorrect: 10, questions: 40, accuracy: 75 });
  });
  it("retorna zero de aproveitamento sem questões", () => {
    expect(summarize([]).accuracy).toBe(0);
  });
});
