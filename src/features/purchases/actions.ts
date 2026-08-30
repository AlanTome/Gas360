"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { db } from "@/db/client";
import { inventoryMovements, products, purchaseItems, purchases } from "@/db/schema";
import { logAudit } from "@/lib/audit";
import { getCurrentUserId } from "@/lib/current-user";
import { redirectWithToast } from "@/lib/redirect-with-toast";
import { formatCurrency } from "@/utils/format-currency";

import { purchaseFormSchema } from "./schema";

export type PurchaseFormState = {
  errors?: Record<string, string[]>;
};

export async function createPurchase(
  _prevState: PurchaseFormState,
  formData: FormData,
): Promise<PurchaseFormState> {
  const result = purchaseFormSchema.safeParse({
    supplierName: formData.get("supplierName"),
    purchasedAt: formData.get("purchasedAt"),
    items: formData.get("items"),
  });

  if (!result.success) {
    return { errors: result.error.flatten().fieldErrors as Record<string, string[]> };
  }

  const userId = await getCurrentUserId();
  const totalCost = result.data.items.reduce(
    (sum, item) => sum + item.quantity * item.unitCost,
    0,
  );

  await db.transaction(async (tx) => {
    const [purchase] = await tx
      .insert(purchases)
      .values({
        supplierName: result.data.supplierName,
        totalCost: totalCost.toFixed(2),
        purchasedAt: result.data.purchasedAt,
        userId,
      })
      .returning();

    for (const item of result.data.items) {
      await tx.insert(purchaseItems).values({
        purchaseId: purchase.id,
        productId: item.productId,
        quantity: item.quantity,
        unitCost: item.unitCost.toFixed(2),
      });

      await tx.insert(inventoryMovements).values({
        productId: item.productId,
        type: "purchase",
        quantity: item.quantity,
        referenceType: "purchase",
        referenceId: purchase.id,
        userId,
      });

      await tx
        .update(products)
        .set({ costPrice: item.unitCost.toFixed(2) })
        .where(eq(products.id, item.productId));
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
  });

  revalidatePath("/purchases");
  revalidatePath("/products");
  revalidatePath("/inventory");
  redirectWithToast("/purchases", "Compra registrada com sucesso!");
}
