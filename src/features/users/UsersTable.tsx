import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import type { getUsers } from "./queries";

type UsersTableProps = {
  users: Awaited<ReturnType<typeof getUsers>>["items"];
  currentUserId: number;
  search?: string;
};

export function UsersTable({ users, currentUserId, search }: UsersTableProps) {
  if (users.length === 0) {
    return (
      <p className="text-muted-foreground">
        {search ? `Nenhum usuário encontrado para "${search}".` : "Nenhum usuário cadastrado ainda."}
      </p>
    );
  }

  return (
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
              <Button
                variant="outline"
                size="sm"
                nativeButton={false}
                render={<Link href={`/users/${user.id}/edit`}>Editar</Link>}
              />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
