import { BackButton } from "@/components/back-button";
import { PurchaseForm } from "@/front/purchases/PurchaseForm";
import type { getActiveProducts } from "@/api/features/products/product.repository";
import { executeGraphQL } from "@/api/graphql/execute";

const ACTIVE_PRODUCTS_QUERY = /* GraphQL */ `
  query ActiveProducts {
    activeProducts {
      id
      name
      sku
      unit
      salePrice
      costPrice
      active
    }
  }
`;

type ActiveProductsQueryResult = {
  activeProducts: Awaited<ReturnType<typeof getActiveProducts>>;
};

export default async function NewPurchasePage() {
  const { activeProducts: products } =
    await executeGraphQL<ActiveProductsQueryResult>(ACTIVE_PRODUCTS_QUERY);

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center gap-2">
        <BackButton />
        <h1 className="text-2xl font-semibold">Nova compra</h1>
      </div>
      <PurchaseForm products={products} />
    </div>
  );
}
