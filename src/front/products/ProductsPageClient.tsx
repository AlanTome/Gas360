"use client";

import { BackButton } from "@/components/back-button";
import { ListFilters } from "@/components/list-filters";
import { ListNavigationProvider } from "@/components/list-navigation-provider";
import { ListTableSkeleton } from "@/components/list-table-skeleton";
import { TablePagination } from "@/components/table-pagination";
import { Card } from "@/components/ui/card";
import { useGraphQLQuery } from "@/front/lib/use-graphql-query";
import { getTotalPages } from "@/utils/pagination";

import { NewProductButton } from "./NewProductButton";
import { ProductsTable, type ProductsTableProduct } from "./ProductsTable";

const PRODUCTS_WITH_STOCK_QUERY = /* GraphQL */ `
  query ProductsWithStock($page: Int!, $pageSize: Int!, $search: String) {
    productsWithStock(page: $page, pageSize: $pageSize, search: $search) {
      items {
        id
        name
        sku
        unit
        salePrice
        costPrice
        active
        stock
      }
      totalCount
    }
  }
`;

type ProductsWithStockQueryResult = {
  productsWithStock: { items: ProductsTableProduct[]; totalCount: number };
};

type ProductsPageClientProps = {
  page: number;
  pageSize: number;
  search?: string;
  defaultOpen: boolean;
  canManageSensitive: boolean;
};

export function ProductsPageClient({
  page,
  pageSize,
  search,
  defaultOpen,
  canManageSensitive,
}: ProductsPageClientProps) {
  const { data, loading, refetch } = useGraphQLQuery<ProductsWithStockQueryResult>(
    PRODUCTS_WITH_STOCK_QUERY,
    { page, pageSize, search: search ?? null },
  );

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BackButton />
          <h1 className="text-2xl font-semibold">Produtos</h1>
        </div>
        <NewProductButton defaultOpen={defaultOpen} onCreated={refetch} />
      </div>
      <ListNavigationProvider>
        <ListFilters
          basePath="/products"
          searchPlaceholder="Buscar por nome..."
          currentSearch={search ?? ""}
          currentPageSize={pageSize}
        />
        <div className="relative">
          <Card className="p-4 shadow-sm">
            {data && (
              <ProductsTable
                products={data.productsWithStock.items}
                search={search}
                canManageSensitive={canManageSensitive}
                refetch={refetch}
              />
            )}
          </Card>
          {loading && <ListTableSkeleton />}
        </div>
        {data && (
          <TablePagination
            page={page}
            totalPages={getTotalPages(data.productsWithStock.totalCount, pageSize)}
            basePath="/products"
            extraParams={{ q: search, pageSize: String(pageSize) }}
          />
        )}
      </ListNavigationProvider>
    </div>
  );
}
