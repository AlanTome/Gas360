import { BackButton } from "@/components/back-button";
import { SaleForm } from "@/front/sales/SaleForm";
import { getActiveCustomers } from "@/api/features/customers/customer.repository";
import { getActivePaymentMethods } from "@/api/features/payments/payment-method.repository";
import { getActiveProducts } from "@/api/features/products/product.repository";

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
        <BackButton />
        <h1 className="text-2xl font-semibold">Nova venda</h1>
      </div>
      <SaleForm products={products} paymentMethods={paymentMethods} customers={customers} />
    </div>
  );
}
