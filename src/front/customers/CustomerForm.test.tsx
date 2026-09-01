import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("sonner", () => ({
  toast: { error: vi.fn(), success: vi.fn() },
}));

import { CustomerForm } from "./CustomerForm";

describe("CustomerForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("mostra o erro de validação retornado pela action ao enviar", async () => {
    const action = vi.fn().mockResolvedValue({
      errors: { name: ["Informe o nome do cliente"] },
    });
    const user = userEvent.setup();

    render(<CustomerForm action={action} submitLabel="Cadastrar cliente" />);

    await user.click(screen.getByRole("button", { name: "Cadastrar cliente" }));

    expect(await screen.findByText("Informe o nome do cliente")).toBeInTheDocument();
  });

  it("formata telefone e CPF já no estado inicial ao editar um cliente existente", () => {
    const action = vi.fn();

    render(
      <CustomerForm
        action={action}
        submitLabel="Salvar alterações"
        customer={{
          name: "Maria Souza",
          phone: "14999999999",
          address: "Rua das Flores, 10",
          cpf: "51977360890",
        }}
      />,
    );

    expect(screen.getByLabelText(/telefone/i)).toHaveValue("(14) 99999-9999");
    expect(screen.getByLabelText(/cpf/i)).toHaveValue("519.773.608-90");
  });

  it("formata o telefone e o CPF conforme o usuário digita", async () => {
    const action = vi.fn();
    const user = userEvent.setup();

    render(<CustomerForm action={action} submitLabel="Cadastrar cliente" />);

    await user.type(screen.getByLabelText(/telefone/i), "14999999999");
    expect(screen.getByLabelText(/telefone/i)).toHaveValue("(14) 99999-9999");

    await user.type(screen.getByLabelText(/cpf/i), "51977360890");
    expect(screen.getByLabelText(/cpf/i)).toHaveValue("519.773.608-90");
  });
});
