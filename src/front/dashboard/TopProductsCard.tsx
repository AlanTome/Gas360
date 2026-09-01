import { Package } from "lucide-react";

type TopProductsCardProps = {
  products: Array<{ productId: number; productName: string; quantity: number }>;
};

export function TopProductsCard({ products }: TopProductsCardProps) {
  const maxQuantity = Math.max(1, ...products.map((product) => product.quantity));

  return (
    <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm">
      <h2 className="text-sm font-semibold">Produtos mais vendidos</h2>
      {products.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nenhuma venda nos últimos 7 dias.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {products.map((product) => (
            <li key={product.productId} className="flex items-center gap-3">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                <Package className="size-4 text-primary" />
              </div>
              <div className="flex flex-1 flex-col gap-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{product.productName}</span>
                  <span className="text-xs text-muted-foreground">{product.quantity} unidades</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${Math.max(6, (product.quantity / maxQuantity) * 100)}%` }}
                  />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
