import { describe, expect, it } from "vitest";

import { purchaseFormSchema } from "./purchase.schema";

describe("purchaseFormSchema", () => {
  it("aceita uma compra válida com múltiplos itens", () => {
    const result = purchaseFormSchema.safeParse({
      supplierName: "Famagas",
      purchasedAt: "2026-08-30",
      items: JSON.stringify([
        { productId: 1, quantity: 10, unitCost: 85.5 },
        { productId: 2, quantity: 5, unitCost: 120 },
      ]),
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.items).toHaveLength(2);
    }
  });

  it("rejeita compra sem itens", () => {
    const result = purchaseFormSchema.safeParse({
      supplierName: "Famagas",
      purchasedAt: "2026-08-30",
      items: JSON.stringify([]),
    });

    expect(result.success).toBe(false);
  });

  it("rejeita fornecedor vazio", () => {
    const result = purchaseFormSchema.safeParse({
      supplierName: "",
      purchasedAt: "2026-08-30",
      items: JSON.stringify([{ productId: 1, quantity: 1, unitCost: 10 }]),
    });

    expect(result.success).toBe(false);
  });

  it("rejeita JSON inválido em items", () => {
    const result = purchaseFormSchema.safeParse({
      supplierName: "Famagas",
      purchasedAt: "2026-08-30",
      items: "não é json",
    });

    expect(result.success).toBe(false);
  });

  it("rejeita item com quantidade ou custo inválidos", () => {
    const result = purchaseFormSchema.safeParse({
      supplierName: "Famagas",
      purchasedAt: "2026-08-30",
      items: JSON.stringify([{ productId: 1, quantity: 0, unitCost: -5 }]),
    });

    expect(result.success).toBe(false);
  });
});
