import { BackButton } from "@/components/back-button";
import { PurchaseForm } from "@/features/purchases/PurchaseForm";
import { getActiveProducts } from "@/features/products/queries";

export default async function NewPurchasePage() {
  const products = await getActiveProducts();

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center gap-2">
        <BackButton href="/purchases" />
        <h1 className="text-2xl font-semibold">Nova compra</h1>
      </div>
      <PurchaseForm products={products} />
    </div>
  );
}
