"use client";

import { useActionState, useEffect, useTransition } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useFormErrorToast } from "@/hooks/use-form-error-toast";
import type { PermissionKey } from "@/api/lib/permissions";

import { createRole, deleteRole, setRolePermission, type RoleFormState } from "./permission.client";

type Role = {
  id: number;
  name: string;
  isSystem: boolean;
  permissionKeys: Set<PermissionKey>;
};

type Permission = {
  id: number;
  key: PermissionKey;
  label: string;
  description: string | null;
};

type RolesManagerProps = {
  roles: Role[];
  allPermissions: Permission[];
  refetch: () => void;
};

const initialState: RoleFormState = {};

function RoleCard({
  role,
  allPermissions,
  refetch,
}: {
  role: Role;
  allPermissions: Permission[];
  refetch: () => void;
}) {
  const [isPending, startTransition] = useTransition();
  const isAdminRole = role.isSystem && role.name === "Administrador";

  function handleToggle(permission: Permission, checked: boolean) {
    startTransition(async () => {
      try {
        await setRolePermission(role.id, permission.id, checked);
        toast.success("Permissões atualizadas.");
        refetch();
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Não foi possível atualizar.");
      }
    });
  }

  function handleDelete() {
    startTransition(async () => {
      try {
        await deleteRole(role.id);
        toast.success("Papel excluído.");
        refetch();
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Não foi possível excluir.");
      }
    });
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="font-semibold">{role.name}</h2>
          {role.isSystem && <Badge variant="secondary">Padrão do sistema</Badge>}
        </div>
        {!role.isSystem && (
          <Button variant="ghost" size="sm" onClick={handleDelete} disabled={isPending}>
            Excluir
          </Button>
        )}
      </div>
      <div className="flex flex-col gap-2">
        {allPermissions.map((permission) => (
          <label
            key={permission.id}
            className="flex cursor-pointer items-start gap-2 rounded-lg p-2 hover:bg-muted"
          >
            <Checkbox
              checked={isAdminRole || role.permissionKeys.has(permission.key)}
              disabled={isAdminRole || isPending}
              onCheckedChange={(checked) => handleToggle(permission, checked)}
              className="mt-0.5"
            />
            <span className="flex flex-col">
              <span className="text-sm font-medium">{permission.label}</span>
              {permission.description && (
                <span className="text-xs text-muted-foreground">{permission.description}</span>
              )}
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}

function CreateRoleForm({ refetch }: { refetch: () => void }) {
  const [state, formAction, isPending] = useActionState(createRole, initialState);
  useFormErrorToast(state.errors);

  useEffect(() => {
    if (state.success) {
      refetch();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  return (
    <form action={formAction} className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm">
      <h2 className="font-semibold">Novo papel</h2>
      <div className="flex items-end gap-2">
        <div className="flex flex-1 flex-col gap-2">
          <Label htmlFor="name">Nome do papel</Label>
          <Input id="name" name="name" placeholder="Ex.: Entregador" />
          {state.errors?.name && (
            <p className="text-sm text-destructive">{state.errors.name[0]}</p>
          )}
        </div>
        <Button type="submit" disabled={isPending}>
          {isPending ? "Criando..." : "Criar papel"}
        </Button>
      </div>
    </form>
  );
}

export function RolesManager({ roles, allPermissions, refetch }: RolesManagerProps) {
  return (
    <div className="flex flex-col gap-4">
      {roles.map((role) => (
        <RoleCard key={role.id} role={role} allPermissions={allPermissions} refetch={refetch} />
      ))}
      <CreateRoleForm refetch={refetch} />
    </div>
  );
}
