import { BackButton } from "@/components/back-button";
import { ListFilters } from "@/components/list-filters";
import { ListNavigationProvider } from "@/components/list-navigation-provider";
import { ListTableSkeleton } from "@/components/list-table-skeleton";
import { TablePagination } from "@/components/table-pagination";
import { Card } from "@/components/ui/card";
import { NewProductButton } from "@/front/products/NewProductButton";
import { ProductsTable } from "@/front/products/ProductsTable";
import type { getProductsWithStock } from "@/api/features/products/product.repository";
import { executeGraphQL } from "@/api/graphql/execute";
import { getCurrentPermissionKeys } from "@/api/lib/require-permission";
import { getTotalPages, parsePageParam, parsePageSizeParam, parseSearchParam } from "@/utils/pagination";

export const dynamic = "force-dynamic";

type ProductsPageProps = {
  searchParams: Promise<{ page?: string; pageSize?: string; q?: string; new?: string }>;
};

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
  productsWithStock: Awaited<ReturnType<typeof getProductsWithStock>>;
};

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const { page: pageParam, pageSize: pageSizeParam, q, new: newParam } = await searchParams;
  const page = parsePageParam(pageParam);
  const pageSize = parsePageSizeParam(pageSizeParam);
  const search = parseSearchParam(q);
  const [{ productsWithStock: { items: products, totalCount } }, permissionKeys] = await Promise.all([
    executeGraphQL<ProductsWithStockQueryResult>(PRODUCTS_WITH_STOCK_QUERY, {
      page,
      pageSize,
      search: search ?? null,
    }),
    getCurrentPermissionKeys(),
  ]);
  const canManageSensitive = permissionKeys.has("manage_sensitive");

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BackButton />
          <h1 className="text-2xl font-semibold">Produtos</h1>
        </div>
        <NewProductButton defaultOpen={newParam === "1"} />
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
            <ProductsTable products={products} search={search} canManageSensitive={canManageSensitive} />
          </Card>
          <ListTableSkeleton />
        </div>
        <TablePagination
          page={page}
          totalPages={getTotalPages(totalCount, pageSize)}
          basePath="/products"
          extraParams={{ q: search, pageSize: String(pageSize) }}
        />
      </ListNavigationProvider>
    </div>
  );
}
