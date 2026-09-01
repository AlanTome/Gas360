"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { ActionButton } from "@/components/action-button";
import { ConfirmActionButton } from "@/components/confirm-action-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency } from "@/utils/format-currency";

import { setProductActive, updateProduct } from "@/server/features/products/product.actions";
import { ProductForm } from "./ProductForm";
import type { getProductsWithStock } from "@/server/features/products/product.repository";

type ProductsTableProduct = Awaited<ReturnType<typeof getProductsWithStock>>["items"][number];

type ProductsTableProps = {
  products: ProductsTableProduct[];
  search?: string;
  canManageSensitive: boolean;
};

export function ProductsTable({ products, search, canManageSensitive }: ProductsTableProps) {
  const router = useRouter();
  const [editingProduct, setEditingProduct] = useState<ProductsTableProduct | null>(null);

  function handleSuccess() {
    setEditingProduct(null);
    toast.success("Produto atualizado com sucesso!");
    router.refresh();
  }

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
    <>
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
                    <Button variant="outline" size="sm" onClick={() => setEditingProduct(product)}>
                      Editar
                    </Button>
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

      <Sheet
        open={editingProduct !== null}
        onOpenChange={(open) => !open && setEditingProduct(null)}
      >
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Editar produto</SheetTitle>
            <SheetDescription>
              {editingProduct ? `Atualize os dados de ${editingProduct.name}.` : null}
            </SheetDescription>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto px-4 pb-4">
            {editingProduct && (
              <ProductForm
                key={editingProduct.id}
                action={updateProduct.bind(null, editingProduct.id)}
                product={editingProduct}
                submitLabel="Salvar alterações"
                onSuccess={handleSuccess}
              />
            )}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
