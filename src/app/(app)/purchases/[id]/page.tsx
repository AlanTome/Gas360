import { PurchaseDetailsPageClient } from "@/front/purchases/PurchaseDetailsPageClient";
import { notFound } from "next/navigation";

type PurchaseDetailsPageProps = {
  params: Promise<{ id: string }>;
};

export default async function PurchaseDetailsPage({ params }: PurchaseDetailsPageProps) {
  const { id } = await params;
  const purchaseId = Number(id);

  if (Number.isNaN(purchaseId)) {
    notFound();
  }

  return <PurchaseDetailsPageClient purchaseId={purchaseId} />;
}
