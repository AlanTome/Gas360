import Link from "next/link";

import { Button } from "@/components/ui/button";
import { InventoryMovementsTable } from "@/features/inventory/InventoryMovementsTable";
import { getInventoryMovements } from "@/features/inventory/queries";

export default async function InventoryPage() {
  const movements = await getInventoryMovements();

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Estoque</h1>
        <div className="flex gap-2">
          <Button variant="outline" nativeButton={false} render={<Link href="/products">Ver produtos</Link>} />
          <Button nativeButton={false} render={<Link href="/inventory/new">Novo ajuste</Link>} />
        </div>
      </div>
      <InventoryMovementsTable movements={movements} />
    </div>
  );
}
