import { HomePageClient } from "@/front/dashboard/HomePageClient";
import { getUserPermissionKeys } from "@/api/features/permissions/permission.repository";
import { getSessionUserId } from "@/api/lib/session";

export const dynamic = "force-dynamic";

export default async function Home() {
  const userId = await getSessionUserId();
  const permissionKeys = userId ? await getUserPermissionKeys(userId) : new Set();

  return <HomePageClient canViewFinancial={permissionKeys.has("view_financial")} />;
}
