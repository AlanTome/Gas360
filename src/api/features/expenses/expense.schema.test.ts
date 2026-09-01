import { describe, expect, it } from "vitest";

import { expenseFormSchema } from "./expense.schema";

describe("expenseFormSchema", () => {
  it("aceita uma despesa válida", () => {
    const result = expenseFormSchema.safeParse({
      description: "Gasolina da moto",
      amount: "50.00",
      expenseDate: "2026-08-30",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.amount).toBe(50);
    }
  });

  it("rejeita descrição vazia", () => {
    const result = expenseFormSchema.safeParse({
      description: "",
      amount: "50.00",
      expenseDate: "2026-08-30",
    });

    expect(result.success).toBe(false);
  });

  it("rejeita valor zero ou negativo", () => {
    const result = expenseFormSchema.safeParse({
      description: "Gasolina",
      amount: "0",
      expenseDate: "2026-08-30",
    });

    expect(result.success).toBe(false);
  });

  it("rejeita data ausente", () => {
    const result = expenseFormSchema.safeParse({
      description: "Gasolina",
      amount: "50.00",
      expenseDate: "",
    });

    expect(result.success).toBe(false);
  });
});
