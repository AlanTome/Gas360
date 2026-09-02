import { notFound } from "next/navigation";

import { SaleDetailsPageClient } from "@/front/sales/SaleDetailsPageClient";
import { getCurrentPermissionKeys } from "@/api/lib/require-permission";

type SaleDetailsPageProps = {
  params: Promise<{ id: string }>;
};

export default async function SaleDetailsPage({ params }: SaleDetailsPageProps) {
  const { id } = await params;
  const saleId = Number(id);

  if (Number.isNaN(saleId)) {
    notFound();
  }

  const permissionKeys = await getCurrentPermissionKeys();

  return (
    <SaleDetailsPageClient saleId={saleId} canManageSensitive={permissionKeys.has("manage_sensitive")} />
  );
}
