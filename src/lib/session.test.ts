import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { createSessionToken, verifySessionToken } from "./session";

const PASSWORD_CHANGED_AT = new Date("2026-01-01T00:00:00Z");

beforeAll(() => {
  process.env.SESSION_SECRET = "segredo-de-teste-nao-use-em-producao";
});

afterEach(() => {
  vi.useRealTimers();
});

describe("createSessionToken / verifySessionToken", () => {
  it("verifica um token recém-criado e devolve o userId e a data de troca de senha", () => {
    const token = createSessionToken(42, PASSWORD_CHANGED_AT);
    expect(verifySessionToken(token)).toEqual({
      userId: 42,
      passwordChangedAtMs: PASSWORD_CHANGED_AT.getTime(),
    });
  });

  it("rejeita um token com assinatura adulterada", () => {
    const token = createSessionToken(42, PASSWORD_CHANGED_AT);
    const tampered = token.slice(0, -4) + "xxxx";
    expect(verifySessionToken(tampered)).toBeNull();
  });

  it("rejeita um token com o userId adulterado (assinatura não confere mais)", () => {
    const token = createSessionToken(42, PASSWORD_CHANGED_AT);
    const [, expiresAt, passwordChangedAt, signature] = token.split(".");
    const tampered = `999.${expiresAt}.${passwordChangedAt}.${signature}`;
    expect(verifySessionToken(tampered)).toBeNull();
  });

  it("rejeita um token expirado", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00Z"));
    const token = createSessionToken(42, PASSWORD_CHANGED_AT);

    vi.setSystemTime(new Date("2026-03-01T00:00:00Z")); // mais de 30 dias depois
    expect(verifySessionToken(token)).toBeNull();
  });

  it("rejeita um token com formato inválido", () => {
    expect(verifySessionToken("token-invalido")).toBeNull();
    expect(verifySessionToken("")).toBeNull();
  });
});
