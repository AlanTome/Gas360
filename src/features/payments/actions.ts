"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { db } from "@/db/client";
import { paymentMethods } from "@/db/schema";
import { redirectWithToast } from "@/lib/redirect-with-toast";

import { paymentMethodFormSchema } from "./schema";

export type PaymentMethodFormState = {
  errors?: Record<string, string[]>;
};

export async function createPaymentMethod(
  _prevState: PaymentMethodFormState,
  formData: FormData,
): Promise<PaymentMethodFormState> {
  const result = paymentMethodFormSchema.safeParse({
    name: formData.get("name"),
    feePercentage: formData.get("feePercentage"),
  });

  if (!result.success) {
    return { errors: result.error.flatten().fieldErrors as Record<string, string[]> };
  }

  await db.insert(paymentMethods).values({
    name: result.data.name,
    feePercentage: result.data.feePercentage.toFixed(2),
  });

  revalidatePath("/payment-methods");
  redirectWithToast("/payment-methods", "Forma de pagamento cadastrada com sucesso!");
}

export async function updatePaymentMethod(
  id: number,
  _prevState: PaymentMethodFormState,
  formData: FormData,
): Promise<PaymentMethodFormState> {
  const result = paymentMethodFormSchema.safeParse({
    name: formData.get("name"),
    feePercentage: formData.get("feePercentage"),
  });

  if (!result.success) {
    return { errors: result.error.flatten().fieldErrors as Record<string, string[]> };
  }

  await db
    .update(paymentMethods)
    .set({
      name: result.data.name,
      feePercentage: result.data.feePercentage.toFixed(2),
    })
    .where(eq(paymentMethods.id, id));

  revalidatePath("/payment-methods");
  redirectWithToast("/payment-methods", "Forma de pagamento atualizada com sucesso!");
}

export async function setPaymentMethodActive(id: number, active: boolean): Promise<void> {
  await db.update(paymentMethods).set({ active }).where(eq(paymentMethods.id, id));
  revalidatePath("/payment-methods");
}
