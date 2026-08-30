import Link from "next/link";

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
  products: Awaited<ReturnType<typeof getProductsWithStock>>;
};

export function ProductsTable({ products }: ProductsTableProps) {
  if (products.length === 0) {
    return (
      <p className="text-muted-foreground">Nenhum produto cadastrado ainda.</p>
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
              <Button
                variant="outline"
                size="sm"
                nativeButton={false} render={<Link href={`/products/${product.id}/edit`}>Editar</Link>}
              />
              <form action={setProductActive.bind(null, product.id, !product.active)}>
                <Button variant="ghost" size="sm" type="submit">
                  {product.active ? "Inativar" : "Ativar"}
                </Button>
              </form>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
