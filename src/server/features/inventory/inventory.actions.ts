"use server";

import { revalidatePath } from "next/cache";

import { getCurrentUserId } from "@/server/lib/current-user";

import * as inventoryService from "./inventory.service";

export type InventoryAdjustmentFormState = {
  errors?: Record<string, string[]>;
  success?: boolean;
};

export async function createInventoryAdjustment(
  _prevState: InventoryAdjustmentFormState,
  formData: FormData,
): Promise<InventoryAdjustmentFormState> {
  const userId = await getCurrentUserId();
  const result = await inventoryService.createInventoryAdjustment(userId, {
    productId: formData.get("productId"),
    direction: formData.get("direction"),
    quantity: formData.get("quantity"),
    reason: formData.get("reason"),
  });

  if (!result.success) {
    return { errors: result.errors };
  }

  revalidatePath("/inventory");
  revalidatePath("/products");
  return { success: true };
}
