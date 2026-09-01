import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/utils/format-currency";

type RecentSalesCardProps = {
  sales: Array<{
    id: number;
    status: "completed" | "cancelled";
    totalAmount: string;
    soldAt: string;
    customerName: string | null;
  }>;
};

export function RecentSalesCard({ sales }: RecentSalesCardProps) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Vendas recentes</h2>
        <Link href="/sales" className="text-xs font-medium text-primary hover:underline">
          Ver todas
        </Link>
      </div>
      {sales.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nenhuma venda registrada ainda.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {sales.map((sale) => (
            <li key={sale.id}>
              <Link
                href={`/sales/${sale.id}`}
                className="flex items-center justify-between gap-2 text-sm hover:opacity-80"
              >
                <div className="flex flex-col leading-tight">
                  <span className="font-medium">#{sale.id} {sale.customerName ?? "Cliente avulso"}</span>
                  <span className="text-xs text-muted-foreground">
                    {new Date(sale.soldAt).toLocaleDateString("pt-BR", { timeZone: "UTC" })}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-medium">{formatCurrency(sale.totalAmount)}</span>
                  <Badge
                    variant="secondary"
                    className={
                      sale.status === "completed"
                        ? "bg-emerald-600 text-white"
                        : undefined
                    }
                  >
                    {sale.status === "completed" ? "Pago" : "Cancelada"}
                  </Badge>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
