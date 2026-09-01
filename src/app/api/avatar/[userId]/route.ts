import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/server/db/client";
import { users } from "@/server/db/schema";
import { getSessionUserId } from "@/server/lib/session";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ userId: string }> },
) {
  const sessionUserId = await getSessionUserId();
  if (!sessionUserId) {
    return new NextResponse(null, { status: 401 });
  }

  const { userId } = await params;
  const id = Number(userId);
  if (!Number.isInteger(id)) {
    return new NextResponse(null, { status: 400 });
  }

  const [user] = await db
    .select({ avatarImage: users.avatarImage, avatarMimeType: users.avatarMimeType })
    .from(users)
    .where(eq(users.id, id));

  if (!user?.avatarImage || !user.avatarMimeType) {
    return new NextResponse(null, { status: 404 });
  }

  return new NextResponse(new Uint8Array(user.avatarImage), {
    headers: {
      "Content-Type": user.avatarMimeType,
      "Cache-Control": "private, max-age=300",
    },
  });
}
