import { ProfilePageClient } from "@/front/profile/ProfilePageClient";
import { getCurrentUserId } from "@/api/lib/current-user";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const userId = await getCurrentUserId();

  return <ProfilePageClient userId={userId} />;
}
