import { BackButton } from "@/components/back-button";
import { createUser } from "@/features/users/actions";
import { UserForm } from "@/features/users/UserForm";
import { getRoles } from "@/features/permissions/queries";
import { requirePermission } from "@/lib/require-permission";

export const dynamic = "force-dynamic";

export default async function NewUserPage() {
  await requirePermission("manage_users");
  const roles = await getRoles();

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center gap-2">
        <BackButton href="/users" />
        <h1 className="text-2xl font-semibold">Novo usuário</h1>
      </div>
      <UserForm action={createUser} roles={roles} submitLabel="Cadastrar usuário" />
    </div>
  );
}
