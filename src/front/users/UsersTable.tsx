"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { updateUser } from "./user.client";
import { UserForm } from "./UserForm";

export type UsersTableUser = {
  id: number;
  name: string;
  email: string;
  roleId: number;
  roleName: string;
};

type UsersTableRole = {
  id: number;
  name: string;
};

type UsersTableProps = {
  users: UsersTableUser[];
  currentUserId: number;
  search?: string;
  roles: UsersTableRole[];
  refetch?: () => void;
};

export function UsersTable({ users, currentUserId, search, roles, refetch }: UsersTableProps) {
  const [editingUser, setEditingUser] = useState<UsersTableUser | null>(null);

  function handleSuccess() {
    setEditingUser(null);
    toast.success("Usuário atualizado com sucesso!");
    refetch?.();
  }

  if (users.length === 0) {
    return (
      <p className="text-muted-foreground">
        {search ? `Nenhum usuário encontrado para "${search}".` : "Nenhum usuário cadastrado ainda."}
      </p>
    );
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nome</TableHead>
            <TableHead>E-mail</TableHead>
            <TableHead>Papel</TableHead>
            <TableHead className="text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id}>
              <TableCell className="font-medium">
                {user.name}
                {user.id === currentUserId && (
                  <Badge variant="secondary" className="ml-2">
                    Você
                  </Badge>
                )}
              </TableCell>
              <TableCell>{user.email}</TableCell>
              <TableCell>{user.roleName}</TableCell>
              <TableCell className="text-right">
                <Button variant="outline" size="sm" onClick={() => setEditingUser(user)}>
                  Editar
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Sheet open={editingUser !== null} onOpenChange={(open) => !open && setEditingUser(null)}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Editar usuário</SheetTitle>
            <SheetDescription>
              {editingUser ? `Atualize os dados e o papel de ${editingUser.name}.` : null}
            </SheetDescription>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto px-4 pb-4">
            {editingUser && (
              <UserForm
                key={editingUser.id}
                action={updateUser.bind(null, editingUser.id)}
                roles={roles}
                user={editingUser}
                submitLabel="Salvar alterações"
                onSuccess={handleSuccess}
              />
            )}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
