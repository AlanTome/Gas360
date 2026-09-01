import { logAudit } from "@/server/lib/audit";
import { requireActionPermission } from "@/server/lib/require-action-permission";

import * as customerRepository from "./customer.repository";
import { customerFormSchema } from "./customer.schema";

export type CustomerServiceResult =
  | { success: true }
  | { success: false; errors: Record<string, string[]> };

export async function createCustomer(userId: number, input: unknown): Promise<CustomerServiceResult> {
  const result = customerFormSchema.safeParse(input);
  if (!result.success) {
    return { success: false, errors: result.error.flatten().fieldErrors as Record<string, string[]> };
  }

  const inserted = await customerRepository.insertCustomer({
    name: result.data.name,
    phone: result.data.phone ?? null,
    address: result.data.address ?? null,
    cpf: result.data.cpf ?? null,
  });

  await logAudit({
    userId,
    action: "create",
    entityType: "customer",
    entityId: inserted.id,
    description: `Cliente "${result.data.name}" cadastrado`,
  });

  return { success: true };
}

export async function updateCustomer(
  userId: number,
  id: number,
  input: unknown,
): Promise<CustomerServiceResult> {
  const result = customerFormSchema.safeParse(input);
  if (!result.success) {
    return { success: false, errors: result.error.flatten().fieldErrors as Record<string, string[]> };
  }

  await customerRepository.updateCustomerRecord(id, {
    name: result.data.name,
    phone: result.data.phone ?? null,
    address: result.data.address ?? null,
    cpf: result.data.cpf ?? null,
  });

  await logAudit({
    userId,
    action: "update",
    entityType: "customer",
    entityId: id,
    description: `Cliente "${result.data.name}" atualizado`,
  });

  return { success: true };
}

export async function setCustomerActive(id: number, active: boolean, name: string): Promise<void> {
  const userId = await requireActionPermission("manage_sensitive");
  await customerRepository.setCustomerActiveRecord(id, active);
  await logAudit({
    userId,
    action: active ? "activate" : "deactivate",
    entityType: "customer",
    entityId: id,
    description: `Cliente "${name}" ${active ? "ativado" : "inativado"}`,
  });
}
