import { logAudit } from "@/server/lib/audit";

import * as inventoryRepository from "./inventory.repository";
import { inventoryAdjustmentFormSchema } from "./inventory.schema";

export type InventoryServiceResult =
  | { success: true }
  | { success: false; errors: Record<string, string[]> };

export async function createInventoryAdjustment(
  userId: number,
  input: unknown,
): Promise<InventoryServiceResult> {
  const result = inventoryAdjustmentFormSchema.safeParse(input);
  if (!result.success) {
    return { success: false, errors: result.error.flatten().fieldErrors as Record<string, string[]> };
  }

  const signedQuantity = result.data.direction === "out" ? -result.data.quantity : result.data.quantity;

  await inventoryRepository.insertInventoryAdjustment({
    productId: result.data.productId,
    quantity: signedQuantity,
    reason: result.data.reason,
    userId,
  });

  const product = await inventoryRepository.getProductName(result.data.productId);

  await logAudit({
    userId,
    action: "update",
    entityType: "inventory_movement",
    entityId: result.data.productId,
    description: `Ajuste de estoque em "${product?.name ?? "produto"}": ${signedQuantity > 0 ? "+" : ""}${signedQuantity} (${result.data.reason})`,
  });

  return { success: true };
}
