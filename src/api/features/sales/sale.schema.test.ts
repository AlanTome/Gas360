import { describe, expect, it } from "vitest";

import { saleFormSchema } from "./sale.schema";

describe("saleFormSchema", () => {
  it("aceita uma venda válida com múltiplos itens", () => {
    const result = saleFormSchema.safeParse({
      soldAt: "2026-08-30",
      paymentMethodId: "1",
      items: JSON.stringify([
        { productId: 1, quantity: 2, unitPrice: 120 },
        { productId: 2, quantity: 1, unitPrice: 180 },
      ]),
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.items).toHaveLength(2);
      expect(result.data.paymentMethodId).toBe(1);
    }
  });

  it("rejeita venda sem itens", () => {
    const result = saleFormSchema.safeParse({
      soldAt: "2026-08-30",
      paymentMethodId: "1",
      items: JSON.stringify([]),
    });

    expect(result.success).toBe(false);
  });

  it("rejeita forma de pagamento ausente", () => {
    const result = saleFormSchema.safeParse({
      soldAt: "2026-08-30",
      paymentMethodId: "",
      items: JSON.stringify([{ productId: 1, quantity: 1, unitPrice: 10 }]),
    });

    expect(result.success).toBe(false);
  });

  it("rejeita item com preço zero ou negativo", () => {
    const result = saleFormSchema.safeParse({
      soldAt: "2026-08-30",
      paymentMethodId: "1",
      items: JSON.stringify([{ productId: 1, quantity: 1, unitPrice: 0 }]),
    });

    expect(result.success).toBe(false);
  });

  it("aceita venda sem cliente (customerId ausente)", () => {
    const result = saleFormSchema.safeParse({
      soldAt: "2026-08-30",
      paymentMethodId: "1",
      items: JSON.stringify([{ productId: 1, quantity: 1, unitPrice: 10 }]),
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.customerId).toBeUndefined();
    }
  });

  it("aceita venda sem cliente quando customerId vem null (caso real do FormData sem Select selecionado)", () => {
    const result = saleFormSchema.safeParse({
      soldAt: "2026-08-30",
      paymentMethodId: "1",
      customerId: null,
      items: JSON.stringify([{ productId: 1, quantity: 1, unitPrice: 10 }]),
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.customerId).toBeUndefined();
    }
  });

  it("aceita venda com cliente informado", () => {
    const result = saleFormSchema.safeParse({
      soldAt: "2026-08-30",
      paymentMethodId: "1",
      customerId: "3",
      items: JSON.stringify([{ productId: 1, quantity: 1, unitPrice: 10 }]),
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.customerId).toBe(3);
    }
  });
});
