import { eq } from "drizzle-orm";

import { db } from "@/server/db/client";
import { roles, users } from "@/server/db/schema";

export async function getProfileByUserId(userId: number) {
  const [profile] = await db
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
  return profile;
}

export async function updateUserProfile(
  userId: number,
  data: { name: string; avatarImage?: Buffer; avatarMimeType?: string },
) {
  await db.update(users).set(data).where(eq(users.id, userId));
}
