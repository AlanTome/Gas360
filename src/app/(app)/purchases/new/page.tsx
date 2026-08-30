import { PurchaseForm } from "@/features/purchases/PurchaseForm";
import { getActiveProducts } from "@/features/products/queries";

export default async function NewPurchasePage() {
  const products = await getActiveProducts();

  return (
    <div className="flex flex-col gap-6 p-8">
      <h1 className="text-2xl font-semibold">Nova compra</h1>
      <PurchaseForm products={products} />
    </div>
  );
}
