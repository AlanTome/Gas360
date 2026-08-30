"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { db } from "@/db/client";
import { inventoryMovements, products } from "@/db/schema";
import { logAudit } from "@/lib/audit";
import { getCurrentUserId } from "@/lib/current-user";
import { redirectWithToast } from "@/lib/redirect-with-toast";

import { inventoryAdjustmentFormSchema } from "./schema";

export type InventoryAdjustmentFormState = {
  errors?: Record<string, string[]>;
};

export async function createInventoryAdjustment(
  _prevState: InventoryAdjustmentFormState,
  formData: FormData,
): Promise<InventoryAdjustmentFormState> {
  const result = inventoryAdjustmentFormSchema.safeParse({
    productId: formData.get("productId"),
    direction: formData.get("direction"),
    quantity: formData.get("quantity"),
    reason: formData.get("reason"),
  });

  if (!result.success) {
    return { errors: result.error.flatten().fieldErrors as Record<string, string[]> };
  }

  const userId = await getCurrentUserId();
  const signedQuantity =
    result.data.direction === "out" ? -result.data.quantity : result.data.quantity;

  await db.insert(inventoryMovements).values({
    productId: result.data.productId,
    type: "adjustment",
    quantity: signedQuantity,
    reason: result.data.reason,
    userId,
  });

  const [product] = await db
    .select({ name: products.name })
    .from(products)
    .where(eq(products.id, result.data.productId));

  await logAudit({
    userId,
    action: "update",
    entityType: "inventory_movement",
    entityId: result.data.productId,
    description: `Ajuste de estoque em "${product?.name ?? "produto"}": ${signedQuantity > 0 ? "+" : ""}${signedQuantity} (${result.data.reason})`,
  });

  revalidatePath("/inventory");
  revalidatePath("/products");
  redirectWithToast("/inventory", "Ajuste de estoque registrado com sucesso!");
}
