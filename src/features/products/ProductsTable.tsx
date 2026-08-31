import Link from "next/link";

import { ActionButton } from "@/components/action-button";
import { ConfirmActionButton } from "@/components/confirm-action-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency } from "@/utils/format-currency";

import { setProductActive } from "./actions";
import type { getProductsWithStock } from "./queries";

type ProductsTableProps = {
  products: Awaited<ReturnType<typeof getProductsWithStock>>["items"];
  search?: string;
  canManageSensitive: boolean;
};

export function ProductsTable({ products, search, canManageSensitive }: ProductsTableProps) {
  if (products.length === 0) {
    return (
      <p className="text-muted-foreground">
        {search
          ? `Nenhum produto encontrado para "${search}".`
          : "Nenhum produto cadastrado ainda."}
      </p>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Nome</TableHead>
          <TableHead>Unidade</TableHead>
          <TableHead>Estoque</TableHead>
          <TableHead>Preço de venda</TableHead>
          <TableHead>Custo</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Ações</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {products.map((product) => (
          <TableRow key={product.id}>
            <TableCell className="font-medium">{product.name}</TableCell>
            <TableCell>{product.unit}</TableCell>
            <TableCell>{product.stock}</TableCell>
            <TableCell>{formatCurrency(product.salePrice)}</TableCell>
            <TableCell>
              {product.costPrice ? formatCurrency(product.costPrice) : "—"}
            </TableCell>
            <TableCell>
              <Badge variant={product.active ? "default" : "secondary"}>
                {product.active ? "Ativo" : "Inativo"}
              </Badge>
            </TableCell>
            <TableCell className="flex justify-end gap-2">
              {canManageSensitive && (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    nativeButton={false} render={<Link href={`/products/${product.id}/edit`}>Editar</Link>}
                  />
                  {product.active ? (
                    <ConfirmActionButton
                      action={setProductActive.bind(null, product.id, false, product.name)}
                      label="Inativar"
                      title={`Inativar ${product.name}?`}
                      description="O produto deixa de aparecer para venda, compra e ajuste de estoque. Você pode reativar quando quiser."
                      confirmLabel="Inativar"
                      successMessage="Produto inativado."
                    />
                  ) : (
                    <ActionButton
                      action={setProductActive.bind(null, product.id, true, product.name)}
                      label="Ativar"
                      successMessage="Produto ativado."
                    />
                  )}
                </>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
