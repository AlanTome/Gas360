"use server";

import { revalidatePath } from "next/cache";

import { getCurrentUserId } from "@/server/lib/current-user";
import { redirectWithToast } from "@/server/lib/redirect-with-toast";

import * as saleService from "./sale.service";

export type SaleFormState = {
  errors?: Record<string, string[]>;
};

export async function createSale(
  _prevState: SaleFormState,
  formData: FormData,
): Promise<SaleFormState> {
  const userId = await getCurrentUserId();
  const result = await saleService.createSale(userId, {
    soldAt: formData.get("soldAt"),
    paymentMethodId: formData.get("paymentMethodId"),
    customerId: formData.get("customerId"),
    items: formData.get("items"),
  });

  if (!result.success) {
    return { errors: result.errors };
  }

  revalidatePath("/sales");
  revalidatePath("/products");
  revalidatePath("/inventory");
  revalidatePath("/finance");
  redirectWithToast("/sales", "Venda registrada com sucesso!");
}

export async function cancelSale(id: number): Promise<void> {
  await saleService.cancelSale(id);

  revalidatePath("/sales");
  revalidatePath(`/sales/${id}`);
  revalidatePath("/products");
  revalidatePath("/inventory");
  revalidatePath("/finance");
}
