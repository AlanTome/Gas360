import { describe, expect, it } from "vitest";

import { inventoryAdjustmentFormSchema } from "./inventory.schema";

describe("inventoryAdjustmentFormSchema", () => {
  it("aceita um ajuste válido de entrada", () => {
    const result = inventoryAdjustmentFormSchema.safeParse({
      productId: "1",
      direction: "in",
      quantity: "10",
      reason: "Contagem de estoque",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.productId).toBe(1);
      expect(result.data.quantity).toBe(10);
    }
  });

  it("rejeita quantidade zero ou negativa", () => {
    const result = inventoryAdjustmentFormSchema.safeParse({
      productId: "1",
      direction: "out",
      quantity: "0",
      reason: "Quebra",
    });

    expect(result.success).toBe(false);
  });

  it("rejeita quando não informa o motivo", () => {
    const result = inventoryAdjustmentFormSchema.safeParse({
      productId: "1",
      direction: "in",
      quantity: "5",
      reason: "",
    });

    expect(result.success).toBe(false);
  });

  it("rejeita direção inválida", () => {
    const result = inventoryAdjustmentFormSchema.safeParse({
      productId: "1",
      direction: "sideways",
      quantity: "5",
      reason: "Teste",
    });

    expect(result.success).toBe(false);
  });
});
