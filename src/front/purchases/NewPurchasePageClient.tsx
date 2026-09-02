"use client";

import { BackButton } from "@/components/back-button";
import { useGraphQLQuery } from "@/front/lib/use-graphql-query";

import { PurchaseForm } from "./PurchaseForm";

const ACTIVE_PRODUCTS_QUERY = /* GraphQL */ `
  query ActiveProducts {
    activeProducts {
      id
      name
    }
  }
`;

type ActiveProductsQueryResult = {
  activeProducts: { id: number; name: string }[];
};

export function NewPurchasePageClient() {
  const { data } = useGraphQLQuery<ActiveProductsQueryResult>(ACTIVE_PRODUCTS_QUERY, {});

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center gap-2">
        <BackButton />
        <h1 className="text-2xl font-semibold">Nova compra</h1>
      </div>
      {data && <PurchaseForm products={data.activeProducts} />}
    </div>
  );
}
