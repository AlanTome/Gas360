"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import { createUser } from "@/server/features/users/user.actions";
import { UserForm } from "./UserForm";

type NewUserButtonRole = {
  id: number;
  name: string;
};

type NewUserButtonProps = {
  roles: NewUserButtonRole[];
};

export function NewUserButton({ roles }: NewUserButtonProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  function handleSuccess() {
    setOpen(false);
    toast.success("Usuário criado com sucesso!");
    router.refresh();
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button>Novo usuário</Button>} />
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Novo usuário</SheetTitle>
          <SheetDescription>Cadastre um novo usuário e defina o papel dele.</SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-4 pb-4">
          <UserForm
            key={open ? "open" : "closed"}
            action={createUser}
            roles={roles}
            submitLabel="Cadastrar usuário"
            onSuccess={handleSuccess}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
