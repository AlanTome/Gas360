"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useFormErrorToast } from "@/hooks/use-form-error-toast";

import { updateProfile, type ProfileFormState } from "./profile.client";

const initialState: ProfileFormState = {};

type ProfileFormProps = {
  userId: number;
  name: string;
  hasAvatar: boolean;
};

export function ProfileForm({ userId, name, hasAvatar }: ProfileFormProps) {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(updateProfile, initialState);
  useFormErrorToast(state.errors);
  const [preview, setPreview] = useState<string | null>(null);
  const [cacheBust] = useState(() => Date.now());

  useEffect(() => {
    if (state.success) {
      router.push(`/profile?toast=${encodeURIComponent("Perfil atualizado com sucesso!")}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  function handleAvatarChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      setPreview(null);
      return;
    }
    setPreview(URL.createObjectURL(file));
  }

  return (
    <form action={formAction} className="flex max-w-md flex-col gap-5">
      <div className="flex flex-col items-center gap-3">
        <div className="relative size-24 shrink-0 overflow-hidden rounded-full border bg-muted">
          {preview ? (
            <Image src={preview} alt="" fill className="object-cover" unoptimized />
          ) : hasAvatar ? (
            <Image
              src={`/api/avatar/${userId}?t=${cacheBust}`}
              alt=""
              fill
              className="object-cover"
              unoptimized
            />
          ) : null}
        </div>
        <div className="flex flex-col items-center gap-1">
          <Label htmlFor="avatar" className="cursor-pointer text-sm text-primary hover:underline">
            Alterar foto
          </Label>
          <Input
            id="avatar"
            name="avatar"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={handleAvatarChange}
          />
          {state.errors?.avatar && (
            <p className="text-sm text-destructive">{state.errors.avatar[0]}</p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="name">Nome</Label>
        <Input id="name" name="name" defaultValue={name} />
        {state.errors?.name && <p className="text-sm text-destructive">{state.errors.name[0]}</p>}
      </div>

      <Button type="submit" disabled={isPending}>
        {isPending ? "Salvando..." : "Salvar alterações"}
      </Button>
    </form>
  );
}
