import Link from "next/link";

import { Button } from "@/components/ui/button";
import { ProductsTable } from "@/features/products/ProductsTable";
import { getProductsWithStock } from "@/features/products/queries";

export default async function ProductsPage() {
  const products = await getProductsWithStock();

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Produtos</h1>
        <div className="flex gap-2">
          <Button variant="outline" nativeButton={false} render={<Link href="/inventory">Ver estoque</Link>} />
          <Button variant="outline" nativeButton={false} render={<Link href="/purchases">Ver compras</Link>} />
          <Button variant="outline" nativeButton={false} render={<Link href="/sales">Ver vendas</Link>} />
          <Button nativeButton={false} render={<Link href="/products/new">Novo produto</Link>} />
        </div>
      </div>
      <ProductsTable products={products} />
    </div>
  );
}
