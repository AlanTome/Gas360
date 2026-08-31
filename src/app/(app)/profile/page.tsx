import { eq } from "drizzle-orm";

import { BackButton } from "@/components/back-button";
import { Card } from "@/components/ui/card";
import { ProfileForm } from "@/features/profile/ProfileForm";
import { db } from "@/db/client";
import { roles, users } from "@/db/schema";
import { getCurrentUserId } from "@/lib/current-user";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const userId = await getCurrentUserId();
  const [user] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      hasAvatar: users.avatarImage,
      roleName: roles.name,
    })
    .from(users)
    .innerJoin(roles, eq(roles.id, users.roleId))
    .where(eq(users.id, userId));

  return (
    <div className="flex flex-col gap-6 p-8">
      <div>
        <div className="flex items-center gap-2">
          <BackButton href="/" />
          <h1 className="text-2xl font-semibold">Meu perfil</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          {user.email} · {user.roleName}
        </p>
      </div>
      <Card className="p-6 shadow-sm">
        <ProfileForm userId={user.id} name={user.name} hasAvatar={user.hasAvatar !== null} />
      </Card>
    </div>
  );
}
