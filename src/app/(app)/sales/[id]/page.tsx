import { notFound } from "next/navigation";

import { BackButton } from "@/components/back-button";
import { ConfirmActionButton } from "@/components/confirm-action-button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cancelSale } from "@/server/features/sales/sale.actions";
import { getSaleById, getSaleItems, getSalePayment } from "@/server/features/sales/sale.repository";
import { getCustomerById } from "@/server/features/customers/customer.repository";
import { getCurrentPermissionKeys } from "@/server/lib/require-permission";
import { formatCurrency } from "@/utils/format-currency";

type SaleDetailsPageProps = {
  params: Promise<{ id: string }>;
};

export default async function SaleDetailsPage({ params }: SaleDetailsPageProps) {
  const { id } = await params;
  const saleId = Number(id);
  const sale = Number.isNaN(saleId) ? undefined : await getSaleById(saleId);

  if (!sale) {
    notFound();
  }

  const [items, payment, customer, permissionKeys] = await Promise.all([
    getSaleItems(sale.id),
    getSalePayment(sale.id),
    sale.customerId ? getCustomerById(sale.customerId) : Promise.resolve(undefined),
    getCurrentPermissionKeys(),
  ]);
  const canManageSensitive = permissionKeys.has("manage_sensitive");

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <BackButton />
            <h1 className="text-2xl font-semibold">Venda #{sale.id}</h1>
          </div>
          <p className="text-muted-foreground">
            {new Date(sale.soldAt).toLocaleDateString("pt-BR", { timeZone: "UTC" })} — {payment?.paymentMethodName}
          </p>
          {customer && (
            <p className="text-muted-foreground">
              Cliente: {customer.name}
              {customer.phone ? ` — ${customer.phone}` : ""}
              {customer.address ? ` — ${customer.address}` : ""}
            </p>
          )}
        </div>
        <div className="flex items-center gap-3">
          <Badge
            variant="secondary"
            className={sale.status === "completed" ? "bg-emerald-600 text-white" : undefined}
          >
            {sale.status === "completed" ? "Concluída" : "Cancelada"}
          </Badge>
          {sale.status === "completed" && canManageSensitive && (
            <ConfirmActionButton
              action={cancelSale.bind(null, sale.id)}
              label="Cancelar venda"
              title="Cancelar esta venda?"
              description="O estoque dos itens vendidos volta a ficar disponível. Essa ação não pode ser desfeita."
              confirmLabel="Cancelar venda"
              successMessage="Venda cancelada."
              variant="destructive"
              size="default"
            />
          )}
        </div>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Produto</TableHead>
            <TableHead>Quantidade</TableHead>
            <TableHead>Preço unitário</TableHead>
            <TableHead>Subtotal</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="font-medium">{item.productName}</TableCell>
              <TableCell>{item.quantity}</TableCell>
              <TableCell>{formatCurrency(item.unitPrice)}</TableCell>
              <TableCell>{formatCurrency(Number(item.unitPrice) * item.quantity)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <p className="text-right text-lg font-semibold">Total: {formatCurrency(sale.totalAmount)}</p>
    </div>
  );
}
