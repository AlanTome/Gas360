import { logAudit } from "@/server/lib/audit";
import { requireActionPermission } from "@/server/lib/require-action-permission";

import * as paymentMethodRepository from "./payment-method.repository";
import { paymentMethodFormSchema } from "./payment-method.schema";

export type PaymentMethodServiceResult =
  | { success: true }
  | { success: false; errors: Record<string, string[]> };

export async function createPaymentMethod(
  userId: number,
  input: unknown,
): Promise<PaymentMethodServiceResult> {
  const result = paymentMethodFormSchema.safeParse(input);
  if (!result.success) {
    return { success: false, errors: result.error.flatten().fieldErrors as Record<string, string[]> };
  }

  const inserted = await paymentMethodRepository.insertPaymentMethod({
    name: result.data.name,
    feePercentage: result.data.feePercentage.toFixed(2),
  });

  await logAudit({
    userId,
    action: "create",
    entityType: "payment_method",
    entityId: inserted.id,
    description: `Forma de pagamento "${result.data.name}" cadastrada`,
  });

  return { success: true };
}

export async function updatePaymentMethod(id: number, input: unknown): Promise<PaymentMethodServiceResult> {
  const result = paymentMethodFormSchema.safeParse(input);
  if (!result.success) {
    return { success: false, errors: result.error.flatten().fieldErrors as Record<string, string[]> };
  }

  const userId = await requireActionPermission("manage_sensitive");

  await paymentMethodRepository.updatePaymentMethodRecord(id, {
    name: result.data.name,
    feePercentage: result.data.feePercentage.toFixed(2),
  });

  await logAudit({
    userId,
    action: "update",
    entityType: "payment_method",
    entityId: id,
    description: `Forma de pagamento "${result.data.name}" atualizada`,
  });

  return { success: true };
}

export async function setPaymentMethodActive(id: number, active: boolean, name: string): Promise<void> {
  const userId = await requireActionPermission("manage_sensitive");
  await paymentMethodRepository.setPaymentMethodActiveRecord(id, active);
  await logAudit({
    userId,
    action: active ? "activate" : "deactivate",
    entityType: "payment_method",
    entityId: id,
    description: `Forma de pagamento "${name}" ${active ? "ativada" : "inativada"}`,
  });
}
