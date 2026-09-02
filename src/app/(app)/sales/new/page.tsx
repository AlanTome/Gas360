import { BackButton } from "@/components/back-button";
import { SaleForm } from "@/front/sales/SaleForm";
import type { getActiveCustomers } from "@/api/features/customers/customer.repository";
import type { getActivePaymentMethods } from "@/api/features/payments/payment-method.repository";
import type { getActiveProducts } from "@/api/features/products/product.repository";
import { executeGraphQL } from "@/api/graphql/execute";

export const dynamic = "force-dynamic";

const NEW_SALE_PAGE_QUERY = /* GraphQL */ `
  query NewSalePageData {
    activeProducts {
      id
      name
      sku
      unit
      salePrice
      costPrice
      active
    }
    activePaymentMethods {
      id
      name
      feePercentage
      active
    }
    activeCustomers {
      id
      name
      phone
      address
      cpf
      active
    }
  }
`;

type NewSalePageQueryResult = {
  activeProducts: Awaited<ReturnType<typeof getActiveProducts>>;
  activePaymentMethods: Awaited<ReturnType<typeof getActivePaymentMethods>>;
  activeCustomers: Awaited<ReturnType<typeof getActiveCustomers>>;
};

export default async function NewSalePage() {
  const {
    activeProducts: products,
    activePaymentMethods: paymentMethods,
    activeCustomers: customers,
  } = await executeGraphQL<NewSalePageQueryResult>(NEW_SALE_PAGE_QUERY);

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
