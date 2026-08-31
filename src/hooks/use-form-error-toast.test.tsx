import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("sonner", () => ({
  toast: { error: vi.fn() },
}));

import { toast } from "sonner";

import { useFormErrorToast } from "./use-form-error-toast";

describe("useFormErrorToast", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("não dispara toast quando não há erros", () => {
    renderHook(() => useFormErrorToast(undefined));
    expect(toast.error).not.toHaveBeenCalled();
  });

  it("dispara toast.error com a mensagem padrão quando há erros", () => {
    const { rerender } = renderHook(
      ({ errors }: { errors?: Record<string, string[]> }) => useFormErrorToast(errors),
      { initialProps: { errors: undefined as Record<string, string[]> | undefined } },
    );
    expect(toast.error).not.toHaveBeenCalled();

    rerender({ errors: { name: ["Informe o nome"] } });
    expect(toast.error).toHaveBeenCalledWith("Verifique os campos destacados.");
  });

  it("usa a mensagem customizada quando fornecida", () => {
    renderHook(() =>
      useFormErrorToast({ password: ["Senha incorreta"] }, "Não foi possível entrar."),
    );
    expect(toast.error).toHaveBeenCalledWith("Não foi possível entrar.");
  });

  it("dispara novamente a cada novo objeto de erros (nova tentativa de envio)", () => {
    const { rerender } = renderHook(
      ({ errors }: { errors?: Record<string, string[]> }) => useFormErrorToast(errors),
      { initialProps: { errors: { name: ["Informe o nome"] } } },
    );
    expect(toast.error).toHaveBeenCalledTimes(1);

    rerender({ errors: { name: ["Informe o nome"] } });
    expect(toast.error).toHaveBeenCalledTimes(2);
  });
});
