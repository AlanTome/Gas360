"use server";

import { eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { db } from "@/db/client";
import {
  inventoryMovements,
  paymentMethods,
  products,
  saleItems,
  salePayments,
  sales,
} from "@/db/schema";
import { logAudit } from "@/lib/audit";
import { getCurrentUserId } from "@/lib/current-user";
import { redirectWithToast } from "@/lib/redirect-with-toast";
import { requireActionPermission } from "@/lib/require-action-permission";
import { formatCurrency } from "@/utils/format-currency";

import { saleFormSchema } from "./schema";

export type SaleFormState = {
  errors?: Record<string, string[]>;
};

class InsufficientStockError extends Error {}

export async function createSale(
  _prevState: SaleFormState,
  formData: FormData,
): Promise<SaleFormState> {
  const result = saleFormSchema.safeParse({
    soldAt: formData.get("soldAt"),
    paymentMethodId: formData.get("paymentMethodId"),
    customerId: formData.get("customerId"),
    items: formData.get("items"),
  });

  if (!result.success) {
    return { errors: result.error.flatten().fieldErrors as Record<string, string[]> };
  }

  const userId = await getCurrentUserId();
  const totalAmount = result.data.items.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0,
  );

  try {
    await db.transaction(async (tx) => {
      const [paymentMethod] = await tx
        .select()
        .from(paymentMethods)
        .where(eq(paymentMethods.id, result.data.paymentMethodId));

      if (!paymentMethod) {
        throw new Error("Forma de pagamento inválida");
      }

      const [sale] = await tx
        .insert(sales)
        .values({
          totalAmount: totalAmount.toFixed(2),
          soldAt: result.data.soldAt,
          customerId: result.data.customerId ?? null,
          userId,
        })
        .returning();

      for (const item of result.data.items) {
        const [{ stock }] = await tx
          .select({
            stock: sql<number>`coalesce(sum(${inventoryMovements.quantity}), 0)`.mapWith(Number),
          })
          .from(inventoryMovements)
          .where(eq(inventoryMovements.productId, item.productId));

        if (stock < item.quantity) {
          const [product] = await tx
            .select({ name: products.name })
            .from(products)
            .where(eq(products.id, item.productId));
          throw new InsufficientStockError(
            `Estoque insuficiente para ${product?.name ?? "produto"}: disponível ${stock}, solicitado ${item.quantity}`,
          );
        }

        const [product] = await tx
          .select({ costPrice: products.costPrice })
          .from(products)
          .where(eq(products.id, item.productId));

        await tx.insert(saleItems).values({
          saleId: sale.id,
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice.toFixed(2),
          unitCostAtSale: product?.costPrice ?? null,
        });

        await tx.insert(inventoryMovements).values({
          productId: item.productId,
          type: "sale",
          quantity: -item.quantity,
          referenceType: "sale",
          referenceId: sale.id,
          userId,
        });
      }

      const feePercentage = Number(paymentMethod.feePercentage);
      const feeAmount = feePercentage > 0 ? (totalAmount * feePercentage) / 100 : 0;

      await tx.insert(salePayments).values({
        saleId: sale.id,
        paymentMethodId: paymentMethod.id,
        amount: totalAmount.toFixed(2),
        feeAmount: feeAmount > 0 ? feeAmount.toFixed(2) : null,
      });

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
      return { errors: { items: [error.message] } };
    }
    throw error;
  }

  revalidatePath("/sales");
  revalidatePath("/products");
  revalidatePath("/inventory");
  revalidatePath("/finance");
  redirectWithToast("/sales", "Venda registrada com sucesso!");
}

export async function cancelSale(id: number): Promise<void> {
  const userId = await requireActionPermission("manage_sensitive");

  await db.transaction(async (tx) => {
    const [sale] = await tx.select().from(sales).where(eq(sales.id, id));
    if (!sale || sale.status === "cancelled") {
      return;
    }

    const items = await tx.select().from(saleItems).where(eq(saleItems.saleId, id));

    for (const item of items) {
      await tx.insert(inventoryMovements).values({
        productId: item.productId,
        type: "return",
        quantity: item.quantity,
        reason: `Cancelamento da venda #${id}`,
        referenceType: "sale",
        referenceId: id,
        userId,
      });
    }

    await tx.update(sales).set({ status: "cancelled" }).where(eq(sales.id, id));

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

  revalidatePath("/sales");
  revalidatePath(`/sales/${id}`);
  revalidatePath("/products");
  revalidatePath("/inventory");
  revalidatePath("/finance");
}
