import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { AUDIT_ACTION_LABELS, AUDIT_ENTITY_LABELS } from "./labels";

export type AuditLogRow = {
  id: number;
  action: string;
  entityType: string;
  entityId: number | null;
  description: string;
  createdAt: string;
  userName: string;
};

type AuditLogTableProps = {
  logs: AuditLogRow[];
  search?: string;
};

const ACTION_BADGE_VARIANT: Record<string, "default" | "secondary" | "destructive"> = {
  create: "default",
  update: "secondary",
  activate: "default",
  deactivate: "secondary",
  cancel: "destructive",
};

function formatDateTime(value: string) {
  return new Date(value).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}

export function AuditLogTable({ logs, search }: AuditLogTableProps) {
  if (logs.length === 0) {
    return (
      <p className="text-muted-foreground">
        {search
          ? `Nenhum registro encontrado para "${search}".`
          : "Nenhuma ação registrada ainda."}
      </p>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Data/hora</TableHead>
          <TableHead>Usuário</TableHead>
          <TableHead>Ação</TableHead>
          <TableHead>Entidade</TableHead>
          <TableHead>Descrição</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {logs.map((log) => (
          <TableRow key={log.id}>
            <TableCell className="whitespace-nowrap">{formatDateTime(log.createdAt)}</TableCell>
            <TableCell className="font-medium">{log.userName}</TableCell>
            <TableCell>
              <Badge variant={ACTION_BADGE_VARIANT[log.action] ?? "secondary"}>
                {AUDIT_ACTION_LABELS[log.action] ?? log.action}
              </Badge>
            </TableCell>
            <TableCell>{AUDIT_ENTITY_LABELS[log.entityType] ?? log.entityType}</TableCell>
            <TableCell>{log.description}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
