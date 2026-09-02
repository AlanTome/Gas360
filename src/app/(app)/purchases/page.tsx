import { PurchasesPageClient } from "@/front/purchases/PurchasesPageClient";
import { parsePageParam, parsePageSizeParam, parseSearchParam } from "@/utils/pagination";

export const dynamic = "force-dynamic";

type PurchasesPageProps = {
  searchParams: Promise<{ page?: string; pageSize?: string; q?: string }>;
};

export default async function PurchasesPage({ searchParams }: PurchasesPageProps) {
  const { page: pageParam, pageSize: pageSizeParam, q } = await searchParams;
  const page = parsePageParam(pageParam);
  const pageSize = parsePageSizeParam(pageSizeParam);
  const search = parseSearchParam(q);

  return <PurchasesPageClient page={page} pageSize={pageSize} search={search} />;
}
