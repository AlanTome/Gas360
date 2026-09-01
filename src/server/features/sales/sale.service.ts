import { db } from "@/server/db/client";
import { logAudit } from "@/server/lib/audit";
import { requireActionPermission } from "@/server/lib/require-action-permission";
import { formatCurrency } from "@/utils/format-currency";

import * as saleRepository from "./sale.repository";
import { saleFormSchema } from "./sale.schema";

export type SaleServiceResult =
  | { success: true }
  | { success: false; errors: Record<string, string[]> };

class InsufficientStockError extends Error {}

export async function createSale(userId: number, input: unknown): Promise<SaleServiceResult> {
  const result = saleFormSchema.safeParse(input);
  if (!result.success) {
    return { success: false, errors: result.error.flatten().fieldErrors as Record<string, string[]> };
  }

  const totalAmount = result.data.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);

  try {
    await db.transaction(async (tx) => {
      const paymentMethod = await saleRepository.getPaymentMethodById(result.data.paymentMethodId, tx);
      if (!paymentMethod) {
        throw new Error("Forma de pagamento inválida");
      }

      const sale = await saleRepository.insertSale(
        {
          totalAmount: totalAmount.toFixed(2),
          soldAt: result.data.soldAt,
          customerId: result.data.customerId ?? null,
          userId,
        },
        tx,
      );

      for (const item of result.data.items) {
        const stock = await saleRepository.getProductStock(item.productId, tx);

        if (stock < item.quantity) {
          const product = await saleRepository.getProductNameAndCost(item.productId, tx);
          throw new InsufficientStockError(
            `Estoque insuficiente para ${product?.name ?? "produto"}: disponível ${stock}, solicitado ${item.quantity}`,
          );
        }

        const product = await saleRepository.getProductNameAndCost(item.productId, tx);

        await saleRepository.insertSaleItem(
          {
            saleId: sale.id,
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.unitPrice.toFixed(2),
            unitCostAtSale: product?.costPrice ?? null,
          },
          tx,
        );

        await saleRepository.insertSaleInventoryMovement(
          { productId: item.productId, quantity: item.quantity, saleId: sale.id, userId },
          tx,
        );
      }

      const feePercentage = Number(paymentMethod.feePercentage);
      const feeAmount = feePercentage > 0 ? (totalAmount * feePercentage) / 100 : 0;

      await saleRepository.insertSalePayment(
        {
          saleId: sale.id,
          paymentMethodId: paymentMethod.id,
          amount: totalAmount.toFixed(2),
          feeAmount: feeAmount > 0 ? feeAmount.toFixed(2) : null,
        },
        tx,
      );

      await logAudit(
        {
          userId,
          action: "create",
          entityType: "sale",
          entityId: sale.id,
          description: `Venda #${sale.id} registrada (${formatCurrency(totalAmount)})`,
        },
        tx,
      );
    });
  } catch (error) {
    if (error instanceof InsufficientStockError) {
      return { success: false, errors: { items: [error.message] } };
    }
    throw error;
  }

  return { success: true };
}

export async function cancelSale(id: number): Promise<void> {
  const userId = await requireActionPermission("manage_sensitive");

  await db.transaction(async (tx) => {
    const sale = await saleRepository.getSaleById(id, tx);
    if (!sale || sale.status === "cancelled") {
      return;
    }

    const items = await saleRepository.getSaleItemRecords(id, tx);

    for (const item of items) {
      await saleRepository.insertSaleReturnMovement(
        { productId: item.productId, quantity: item.quantity, saleId: id, userId },
        tx,
      );
    }

    await saleRepository.updateSaleStatus(id, "cancelled", tx);

    await logAudit(
      {
        userId,
        action: "cancel",
        entityType: "sale",
        entityId: id,
        description: `Venda #${id} cancelada`,
      },
      tx,
    );
  });
}
