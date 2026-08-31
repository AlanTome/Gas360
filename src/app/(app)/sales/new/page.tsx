import { BackButton } from "@/components/back-button";
import { SaleForm } from "@/features/sales/SaleForm";
import { getActiveCustomers } from "@/features/customers/queries";
import { getActivePaymentMethods } from "@/features/payments/queries";
import { getActiveProducts } from "@/features/products/queries";

export const dynamic = "force-dynamic";

export default async function NewSalePage() {
  const [products, paymentMethods, customers] = await Promise.all([
    getActiveProducts(),
    getActivePaymentMethods(),
    getActiveCustomers(),
  ]);

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center gap-2">
        <BackButton href="/sales" />
        <h1 className="text-2xl font-semibold">Nova venda</h1>
      </div>
      <SaleForm products={products} paymentMethods={paymentMethods} customers={customers} />
    </div>
  );
}
