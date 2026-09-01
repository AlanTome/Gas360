import { db } from "@/server/db/client";
import { logAudit } from "@/server/lib/audit";
import { formatCurrency } from "@/utils/format-currency";

import * as purchaseRepository from "./purchase.repository";
import { purchaseFormSchema } from "./purchase.schema";

export type PurchaseServiceResult =
  | { success: true; purchaseId: number }
  | { success: false; errors: Record<string, string[]> };

export async function createPurchase(userId: number, input: unknown): Promise<PurchaseServiceResult> {
  const result = purchaseFormSchema.safeParse(input);
  if (!result.success) {
    return { success: false, errors: result.error.flatten().fieldErrors as Record<string, string[]> };
  }

  const totalCost = result.data.items.reduce((sum, item) => sum + item.quantity * item.unitCost, 0);

  const purchaseId = await db.transaction(async (tx) => {
    const purchase = await purchaseRepository.insertPurchase(
      {
        supplierName: result.data.supplierName,
        totalCost: totalCost.toFixed(2),
        purchasedAt: result.data.purchasedAt,
        userId,
      },
      tx,
    );

    for (const item of result.data.items) {
      await purchaseRepository.insertPurchaseItem(
        {
          purchaseId: purchase.id,
          productId: item.productId,
          quantity: item.quantity,
          unitCost: item.unitCost.toFixed(2),
        },
        tx,
      );

      await purchaseRepository.insertPurchaseInventoryMovement(
        { productId: item.productId, quantity: item.quantity, purchaseId: purchase.id, userId },
        tx,
      );

      await purchaseRepository.updateProductCostPrice(item.productId, item.unitCost.toFixed(2), tx);
    }

    await logAudit(
      {
        userId,
        action: "create",
        entityType: "purchase",
        entityId: purchase.id,
        description: `Compra de ${result.data.supplierName} registrada (${formatCurrency(totalCost)})`,
      },
      tx,
    );

    return purchase.id;
  });

  return { success: true, purchaseId };
}
