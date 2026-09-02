import { PermissionsPageClient } from "@/front/permissions/PermissionsPageClient";
import { requirePermission } from "@/api/lib/require-permission";

export const dynamic = "force-dynamic";

export default async function PermissionsPage() {
  await requirePermission("manage_users");

  return <PermissionsPageClient />;
}
