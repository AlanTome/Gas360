import { notFound } from "next/navigation";

import { BackButton } from "@/components/back-button";
import { updateUser } from "@/features/users/actions";
import { UserForm } from "@/features/users/UserForm";
import { getUserById } from "@/features/users/queries";
import { getRoles } from "@/features/permissions/queries";
import { requirePermission } from "@/lib/require-permission";

export const dynamic = "force-dynamic";

type EditUserPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditUserPage({ params }: EditUserPageProps) {
  await requirePermission("manage_users");
  const { id } = await params;
  const userId = Number(id);
  const [user, roles] = await Promise.all([
    Number.isNaN(userId) ? undefined : getUserById(userId),
    getRoles(),
  ]);

  if (!user) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center gap-2">
        <BackButton href="/users" />
        <h1 className="text-2xl font-semibold">Editar usuário</h1>
      </div>
      <UserForm
        action={updateUser.bind(null, userId)}
        roles={roles}
        user={user}
        submitLabel="Salvar alterações"
      />
    </div>
  );
}
