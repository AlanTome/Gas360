import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const movementTypeLabels: Record<string, string> = {
  purchase: "Compra",
  sale: "Venda",
  adjustment: "Ajuste",
  return: "Devolução",
};

export type InventoryMovementRow = {
  id: number;
  productName: string;
  type: string;
  quantity: number;
  reason: string | null;
  createdAt: string;
  userName: string;
};

type InventoryMovementsTableProps = {
  movements: InventoryMovementRow[];
  search?: string;
};

export function InventoryMovementsTable({ movements, search }: InventoryMovementsTableProps) {
  if (movements.length === 0) {
    return (
      <p className="text-muted-foreground">
        {search
          ? `Nenhuma movimentação encontrada para "${search}".`
          : "Nenhuma movimentação registrada ainda."}
      </p>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Data</TableHead>
          <TableHead>Produto</TableHead>
          <TableHead>Tipo</TableHead>
          <TableHead>Quantidade</TableHead>
          <TableHead>Motivo</TableHead>
          <TableHead>Responsável</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {movements.map((movement) => (
          <TableRow key={movement.id}>
            <TableCell>{new Date(movement.createdAt).toLocaleDateString("pt-BR")}</TableCell>
            <TableCell className="font-medium">{movement.productName}</TableCell>
            <TableCell>
              <Badge variant="secondary">{movementTypeLabels[movement.type] ?? movement.type}</Badge>
            </TableCell>
            <TableCell className={movement.quantity < 0 ? "text-destructive" : "text-primary"}>
              {movement.quantity > 0 ? `+${movement.quantity}` : movement.quantity}
            </TableCell>
            <TableCell>{movement.reason ?? "—"}</TableCell>
            <TableCell>{movement.userName}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
