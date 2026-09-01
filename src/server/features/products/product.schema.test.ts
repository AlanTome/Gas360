import { describe, expect, it } from "vitest";

import { productFormSchema } from "@/server/features/products/product.schema";

describe("productFormSchema", () => {
  it("aceita um produto válido sem custo informado", () => {
    const result = productFormSchema.safeParse({
      name: "Botijão P13",
      sku: "",
      unit: "unidade",
      salePrice: "120.00",
      costPrice: "",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.costPrice).toBeUndefined();
      expect(result.data.salePrice).toBe(120);
    }
  });

  it("aceita custo informado e converte para número", () => {
    const result = productFormSchema.safeParse({
      name: "Botijão P13",
      unit: "unidade",
      salePrice: "120.00",
      costPrice: "85.50",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.costPrice).toBe(85.5);
    }
  });

  it("rejeita nome vazio", () => {
    const result = productFormSchema.safeParse({
      name: "",
      unit: "unidade",
      salePrice: "120.00",
    });

    expect(result.success).toBe(false);
  });

  it("rejeita preço de venda zero ou negativo", () => {
    const result = productFormSchema.safeParse({
      name: "Botijão P13",
      unit: "unidade",
      salePrice: "0",
    });

    expect(result.success).toBe(false);
  });

  it("rejeita custo negativo quando informado", () => {
    const result = productFormSchema.safeParse({
      name: "Botijão P13",
      unit: "unidade",
      salePrice: "120.00",
      costPrice: "-10",
    });

    expect(result.success).toBe(false);
  });
});
