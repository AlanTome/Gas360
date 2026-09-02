import { InventoryPageClient } from "@/front/inventory/InventoryPageClient";
import { parsePageParam, parsePageSizeParam, parseSearchParam } from "@/utils/pagination";

export const dynamic = "force-dynamic";

type InventoryPageProps = {
  searchParams: Promise<{ page?: string; pageSize?: string; q?: string }>;
};

export default async function InventoryPage({ searchParams }: InventoryPageProps) {
  const { page: pageParam, pageSize: pageSizeParam, q } = await searchParams;
  const page = parsePageParam(pageParam);
  const pageSize = parsePageSizeParam(pageSizeParam);
  const search = parseSearchParam(q);

  return <InventoryPageClient page={page} pageSize={pageSize} search={search} />;
}
