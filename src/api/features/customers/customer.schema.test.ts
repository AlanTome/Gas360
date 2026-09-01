import { describe, expect, it } from "vitest";

import { customerFormSchema } from "./customer.schema";

describe("customerFormSchema", () => {
  it("aceita um cliente só com nome", () => {
    const result = customerFormSchema.safeParse({
      name: "João da Silva",
      phone: "",
      address: "",
      cpf: "",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.phone).toBeUndefined();
      expect(result.data.address).toBeUndefined();
      expect(result.data.cpf).toBeUndefined();
    }
  });

  it("aceita todos os campos preenchidos", () => {
    const result = customerFormSchema.safeParse({
      name: "João da Silva",
      phone: "(14) 99999-0000",
      address: "Rua das Flores, 123",
      cpf: "123.456.789-00",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.phone).toBe("(14) 99999-0000");
      expect(result.data.address).toBe("Rua das Flores, 123");
      expect(result.data.cpf).toBe("123.456.789-00");
    }
  });

  it("rejeita nome vazio", () => {
    const result = customerFormSchema.safeParse({
      name: "",
      phone: "",
      address: "",
      cpf: "",
    });

    expect(result.success).toBe(false);
  });
});
