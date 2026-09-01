"use client";

import { useActionState, useEffect } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useFormErrorToast } from "@/hooks/use-form-error-toast";

import type { UserFormState } from "@/server/features/users/user.actions";

type UserFormRole = {
  id: number;
  name: string;
};

type UserFormUser = {
  name: string;
  email: string;
  roleId: number;
};

type UserFormProps = {
  action: (state: UserFormState, formData: FormData) => Promise<UserFormState>;
  roles: UserFormRole[];
  user?: UserFormUser;
  submitLabel: string;
  onSuccess?: () => void;
};

const initialState: UserFormState = {};

export function UserForm({ action, roles, user, submitLabel, onSuccess }: UserFormProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  useFormErrorToast(state.errors);

  useEffect(() => {
    if (state.success) {
      onSuccess?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  return (
    <form action={formAction} className="flex max-w-md flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="name">Nome</Label>
        <Input id="name" name="name" defaultValue={user?.name} />
        {state.errors?.name && <p className="text-sm text-destructive">{state.errors.name[0]}</p>}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="email">E-mail</Label>
        <Input id="email" name="email" type="email" defaultValue={user?.email} />
        {state.errors?.email && <p className="text-sm text-destructive">{state.errors.email[0]}</p>}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="password">{user ? "Nova senha (opcional)" : "Senha"}</Label>
        <Input id="password" name="password" type="password" />
        {state.errors?.password && (
          <p className="text-sm text-destructive">{state.errors.password[0]}</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="roleId">Papel</Label>
        <Select
          name="roleId"
          defaultValue={user ? String(user.roleId) : undefined}
          items={roles.map((role) => ({ value: String(role.id), label: role.name }))}
        >
          <SelectTrigger id="roleId" className="w-full">
            <SelectValue placeholder="Selecione um papel" />
          </SelectTrigger>
          <SelectContent>
            {roles.map((role) => (
              <SelectItem key={role.id} value={String(role.id)}>
                {role.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {state.errors?.roleId && (
          <p className="text-sm text-destructive">{state.errors.roleId[0]}</p>
        )}
      </div>

      <Button type="submit" disabled={isPending}>
        {isPending ? "Salvando..." : submitLabel}
      </Button>
    </form>
  );
}
