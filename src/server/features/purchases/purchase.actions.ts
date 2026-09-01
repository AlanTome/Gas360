"use server";

import { revalidatePath } from "next/cache";

import { getCurrentUserId } from "@/server/lib/current-user";
import { redirectWithToast } from "@/server/lib/redirect-with-toast";

import * as purchaseService from "./purchase.service";

export type PurchaseFormState = {
  errors?: Record<string, string[]>;
};

export async function createPurchase(
  _prevState: PurchaseFormState,
  formData: FormData,
): Promise<PurchaseFormState> {
  const userId = await getCurrentUserId();
  const result = await purchaseService.createPurchase(userId, {
    supplierName: formData.get("supplierName"),
    purchasedAt: formData.get("purchasedAt"),
    items: formData.get("items"),
  });

  if (!result.success) {
    return { errors: result.errors };
  }

  revalidatePath("/purchases");
  revalidatePath("/products");
  revalidatePath("/inventory");
  redirectWithToast("/purchases", "Compra registrada com sucesso!");
}
