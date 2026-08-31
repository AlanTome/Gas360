"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { db } from "@/db/client";
import { paymentMethods } from "@/db/schema";
import { logAudit } from "@/lib/audit";
import { getCurrentUserId } from "@/lib/current-user";
import { redirectWithToast } from "@/lib/redirect-with-toast";
import { requireActionPermission } from "@/lib/require-action-permission";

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

  const userId = await getCurrentUserId();

  const [inserted] = await db
    .insert(paymentMethods)
    .values({
      name: result.data.name,
      feePercentage: result.data.feePercentage.toFixed(2),
    })
    .returning();

  await logAudit({
    userId,
    action: "create",
    entityType: "payment_method",
    entityId: inserted.id,
    description: `Forma de pagamento "${result.data.name}" cadastrada`,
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

  const userId = await requireActionPermission("manage_sensitive");

  await db
    .update(paymentMethods)
    .set({
      name: result.data.name,
      feePercentage: result.data.feePercentage.toFixed(2),
    })
    .where(eq(paymentMethods.id, id));

  await logAudit({
    userId,
    action: "update",
    entityType: "payment_method",
    entityId: id,
    description: `Forma de pagamento "${result.data.name}" atualizada`,
  });

  revalidatePath("/payment-methods");
  redirectWithToast("/payment-methods", "Forma de pagamento atualizada com sucesso!");
}

export async function setPaymentMethodActive(
  id: number,
  active: boolean,
  name: string,
): Promise<void> {
  const userId = await requireActionPermission("manage_sensitive");
  await db.update(paymentMethods).set({ active }).where(eq(paymentMethods.id, id));
  await logAudit({
    userId,
    action: active ? "activate" : "deactivate",
    entityType: "payment_method",
    entityId: id,
    description: `Forma de pagamento "${name}" ${active ? "ativada" : "inativada"}`,
  });
  revalidatePath("/payment-methods");
}
