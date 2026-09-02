"use client";

import { BackButton } from "@/components/back-button";
import { useGraphQLQuery } from "@/front/lib/use-graphql-query";

import { SaleForm } from "./SaleForm";

const NEW_SALE_PAGE_QUERY = /* GraphQL */ `
  query NewSalePageData {
    activeProducts {
      id
      name
      salePrice
    }
    activePaymentMethods {
      id
      name
    }
    activeCustomers {
      id
      name
      phone
    }
  }
`;

type NewSalePageQueryResult = {
  activeProducts: { id: number; name: string; salePrice: string }[];
  activePaymentMethods: { id: number; name: string }[];
  activeCustomers: { id: number; name: string; phone: string | null }[];
};

export function NewSalePageClient() {
  const { data, refetch } = useGraphQLQuery<NewSalePageQueryResult>(NEW_SALE_PAGE_QUERY, {});

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center gap-2">
        <BackButton />
        <h1 className="text-2xl font-semibold">Nova venda</h1>
      </div>
      {data && (
        <SaleForm
          products={data.activeProducts}
          paymentMethods={data.activePaymentMethods}
          customers={data.activeCustomers}
          onCustomerCreated={refetch}
        />
      )}
    </div>
  );
}
