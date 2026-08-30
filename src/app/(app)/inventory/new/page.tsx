import { InventoryMovementForm } from "@/features/inventory/InventoryMovementForm";
import { getActiveProducts } from "@/features/products/queries";

export default async function NewInventoryAdjustmentPage() {
  const products = await getActiveProducts();

  return (
    <div className="flex flex-col gap-6 p-8">
      <h1 className="text-2xl font-semibold">Ajuste manual de estoque</h1>
      <InventoryMovementForm products={products} />
    </div>
  );
}
