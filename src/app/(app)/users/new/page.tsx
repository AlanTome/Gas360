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
      <h1 className="text-2xl font-semibold">Novo usuário</h1>
      <UserForm action={createUser} roles={roles} submitLabel="Cadastrar usuário" />
    </div>
  );
}
