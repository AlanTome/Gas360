"use server";

import { revalidatePath } from "next/cache";

import { getCurrentUserId } from "@/server/lib/current-user";

import * as paymentMethodService from "./payment-method.service";

export type PaymentMethodFormState = {
  errors?: Record<string, string[]>;
  success?: boolean;
};

export async function createPaymentMethod(
  _prevState: PaymentMethodFormState,
  formData: FormData,
): Promise<PaymentMethodFormState> {
  const userId = await getCurrentUserId();
  const result = await paymentMethodService.createPaymentMethod(userId, {
    name: formData.get("name"),
    feePercentage: formData.get("feePercentage"),
  });

  if (!result.success) {
    return { errors: result.errors };
  }

  revalidatePath("/payment-methods");
  return { success: true };
}

export async function updatePaymentMethod(
  id: number,
  _prevState: PaymentMethodFormState,
  formData: FormData,
): Promise<PaymentMethodFormState> {
  const result = await paymentMethodService.updatePaymentMethod(id, {
    name: formData.get("name"),
    feePercentage: formData.get("feePercentage"),
  });

  if (!result.success) {
    return { errors: result.errors };
  }

  revalidatePath("/payment-methods");
  return { success: true };
}

export async function setPaymentMethodActive(id: number, active: boolean, name: string): Promise<void> {
  await paymentMethodService.setPaymentMethodActive(id, active, name);
  revalidatePath("/payment-methods");
}
