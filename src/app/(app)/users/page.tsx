import Link from "next/link";

import { BackButton } from "@/components/back-button";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { UsersTable } from "@/features/users/UsersTable";
import { getUsers } from "@/features/users/queries";
import { getCurrentUserId } from "@/lib/current-user";
import { requirePermission } from "@/lib/require-permission";

export const dynamic = "force-dynamic";

export default async function UsersPage() {
  await requirePermission("manage_users");
  const [users, currentUserId] = await Promise.all([getUsers(), getCurrentUserId()]);

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BackButton href="/" />
          <h1 className="text-2xl font-semibold">Usuários</h1>
        </div>
        <Button nativeButton={false} render={<Link href="/users/new">Novo usuário</Link>} />
      </div>
      <Card className="p-4 shadow-sm">
        <UsersTable users={users} currentUserId={currentUserId} />
      </Card>
    </div>
  );
}
