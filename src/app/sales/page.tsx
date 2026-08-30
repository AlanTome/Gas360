import Link from "next/link";

import { Button } from "@/components/ui/button";
import { SalesTable } from "@/features/sales/SalesTable";
import { getSales } from "@/features/sales/queries";

export default async function SalesPage() {
  const sales = await getSales();

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Vendas</h1>
        <Button nativeButton={false} render={<Link href="/sales/new">Nova venda</Link>} />
      </div>
      <SalesTable sales={sales} />
    </div>
  );
}
