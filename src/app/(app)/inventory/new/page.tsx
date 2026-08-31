import { BackButton } from "@/components/back-button";
import { InventoryMovementForm } from "@/features/inventory/InventoryMovementForm";
import { getActiveProducts } from "@/features/products/queries";

export default async function NewInventoryAdjustmentPage() {
  const products = await getActiveProducts();

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center gap-2">
        <BackButton href="/inventory" />
        <h1 className="text-2xl font-semibold">Ajuste manual de estoque</h1>
      </div>
      <InventoryMovementForm products={products} />
    </div>
  );
}
