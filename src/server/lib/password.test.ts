import { describe, expect, it } from "vitest";

import { hashPassword, verifyPassword } from "./password";

describe("hashPassword / verifyPassword", () => {
  it("verifica a senha correta", () => {
    const stored = hashPassword("minha-senha-123");
    expect(verifyPassword("minha-senha-123", stored)).toBe(true);
  });

  it("rejeita a senha errada", () => {
    const stored = hashPassword("minha-senha-123");
    expect(verifyPassword("senha-errada", stored)).toBe(false);
  });

  it("nunca grava a senha em texto puro no hash", () => {
    const stored = hashPassword("minha-senha-123");
    expect(stored).not.toContain("minha-senha-123");
  });

  it("gera hashes diferentes para a mesma senha (salt aleatório)", () => {
    const first = hashPassword("mesma-senha");
    const second = hashPassword("mesma-senha");
    expect(first).not.toBe(second);
  });

  it("rejeita um valor armazenado malformado sem lançar erro", () => {
    expect(verifyPassword("qualquer", "valor-sem-separador")).toBe(false);
  });
});
