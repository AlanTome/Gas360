import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}));

vi.mock("sonner", () => ({
  toast: { error: vi.fn(), success: vi.fn() },
}));

import { ProductsTable } from "./ProductsTable";

const product = {
  id: 1,
  name: "Botijão P13",
  sku: null,
  unit: "unidade",
  salePrice: "120.00",
  costPrice: "89.00",
  active: true,
  createdAt: new Date(),
  stock: 10,
};

describe("ProductsTable", () => {
  it("esconde Editar/Inativar quando o usuário não pode gerenciar dados sensíveis", () => {
    render(<ProductsTable products={[product]} search={undefined} canManageSensitive={false} />);

    expect(screen.queryByRole("button", { name: "Editar" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Inativar" })).not.toBeInTheDocument();
  });

  it("mostra Editar/Inativar quando o usuário pode gerenciar dados sensíveis", () => {
    render(<ProductsTable products={[product]} search={undefined} canManageSensitive={true} />);

    expect(screen.getByRole("button", { name: "Editar" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Inativar" })).toBeInTheDocument();
  });

  it("mostra Ativar em vez de Inativar para um produto inativo", () => {
    render(
      <ProductsTable
        products={[{ ...product, active: false }]}
        search={undefined}
        canManageSensitive={true}
      />,
    );

    expect(screen.getByRole("button", { name: "Ativar" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Inativar" })).not.toBeInTheDocument();
  });

  it("mostra a mensagem de lista vazia com o termo buscado", () => {
    render(<ProductsTable products={[]} search="botijão" canManageSensitive={false} />);

    expect(screen.getByText('Nenhum produto encontrado para "botijão".')).toBeInTheDocument();
  });
});
