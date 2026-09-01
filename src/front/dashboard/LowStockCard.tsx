import Link from "next/link";
import { PackageX } from "lucide-react";

type LowStockCardProps = {
  products: Array<{ id: number; name: string; unit: string; stock: number }>;
  threshold: number;
};

export function LowStockCard({ products, threshold }: LowStockCardProps) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Estoque baixo</h2>
        <Link href="/products" className="text-xs font-medium text-primary hover:underline">
          Ver todos
        </Link>
      </div>
      {products.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Nenhum produto com estoque abaixo de {threshold} unidades.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {products.map((product) => (
            <li key={product.id} className="flex items-center gap-3">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-destructive/10">
                <PackageX className="size-4 text-destructive" />
              </div>
              <div className="flex flex-1 flex-col leading-tight">
                <span className="text-sm font-medium">{product.name}</span>
                <span className="text-xs text-destructive">
                  Últimas {product.stock} {product.unit}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
