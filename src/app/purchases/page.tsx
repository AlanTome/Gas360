import Link from "next/link";

import { Button } from "@/components/ui/button";
import { PurchasesTable } from "@/features/purchases/PurchasesTable";
import { getPurchases } from "@/features/purchases/queries";

export default async function PurchasesPage() {
  const purchases = await getPurchases();

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Compras</h1>
        <Button nativeButton={false} render={<Link href="/purchases/new">Nova compra</Link>} />
      </div>
      <PurchasesTable purchases={purchases} />
    </div>
  );
}
