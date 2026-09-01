import { describe, expect, it } from "vitest";

import { paymentMethodFormSchema } from "./payment-method.schema";

describe("paymentMethodFormSchema", () => {
  it("aceita uma forma de pagamento válida com taxa zero", () => {
    const result = paymentMethodFormSchema.safeParse({ name: "Pix", feePercentage: "0" });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.feePercentage).toBe(0);
    }
  });

  it("aceita uma taxa maior que zero", () => {
    const result = paymentMethodFormSchema.safeParse({
      name: "Cartão de crédito",
      feePercentage: "4.5",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.feePercentage).toBe(4.5);
    }
  });

  it("rejeita nome vazio", () => {
    const result = paymentMethodFormSchema.safeParse({ name: "", feePercentage: "0" });
    expect(result.success).toBe(false);
  });

  it("rejeita taxa negativa", () => {
    const result = paymentMethodFormSchema.safeParse({ name: "Pix", feePercentage: "-1" });
    expect(result.success).toBe(false);
  });

  it("rejeita taxa acima de 100", () => {
    const result = paymentMethodFormSchema.safeParse({ name: "Pix", feePercentage: "150" });
    expect(result.success).toBe(false);
  });
});
