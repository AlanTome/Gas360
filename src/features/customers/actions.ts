"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { db } from "@/db/client";
import { customers } from "@/db/schema";
import { logAudit } from "@/lib/audit";
import { getCurrentUserId } from "@/lib/current-user";
import { redirectWithToast } from "@/lib/redirect-with-toast";
import { requireActionPermission } from "@/lib/require-action-permission";

import { customerFormSchema } from "./schema";

export type CustomerFormState = {
  errors?: Record<string, string[]>;
};

export async function createCustomer(
  _prevState: CustomerFormState,
  formData: FormData,
): Promise<CustomerFormState> {
  const result = customerFormSchema.safeParse({
    name: formData.get("name"),
    phone: formData.get("phone"),
    address: formData.get("address"),
    cpf: formData.get("cpf"),
  });

  if (!result.success) {
    return { errors: result.error.flatten().fieldErrors as Record<string, string[]> };
  }

  const userId = await getCurrentUserId();

  const [inserted] = await db
    .insert(customers)
    .values({
      name: result.data.name,
      phone: result.data.phone ?? null,
      address: result.data.address ?? null,
      cpf: result.data.cpf ?? null,
    })
    .returning();

  await logAudit({
    userId,
    action: "create",
    entityType: "customer",
    entityId: inserted.id,
    description: `Cliente "${result.data.name}" cadastrado`,
  });

  revalidatePath("/customers");
  revalidatePath("/sales/new");
  redirectWithToast("/customers", "Cliente cadastrado com sucesso!");
}

export async function updateCustomer(
  id: number,
  _prevState: CustomerFormState,
  formData: FormData,
): Promise<CustomerFormState> {
  const result = customerFormSchema.safeParse({
    name: formData.get("name"),
    phone: formData.get("phone"),
    address: formData.get("address"),
    cpf: formData.get("cpf"),
  });

  if (!result.success) {
    return { errors: result.error.flatten().fieldErrors as Record<string, string[]> };
  }

  const userId = await getCurrentUserId();

  await db
    .update(customers)
    .set({
      name: result.data.name,
      phone: result.data.phone ?? null,
      address: result.data.address ?? null,
      cpf: result.data.cpf ?? null,
    })
    .where(eq(customers.id, id));

  await logAudit({
    userId,
    action: "update",
    entityType: "customer",
    entityId: id,
    description: `Cliente "${result.data.name}" atualizado`,
  });

  revalidatePath("/customers");
  redirectWithToast("/customers", "Cliente atualizado com sucesso!");
}

export async function setCustomerActive(id: number, active: boolean, name: string): Promise<void> {
  const userId = await requireActionPermission("manage_sensitive");
  await db.update(customers).set({ active }).where(eq(customers.id, id));
  await logAudit({
    userId,
    action: active ? "activate" : "deactivate",
    entityType: "customer",
    entityId: id,
    description: `Cliente "${name}" ${active ? "ativado" : "inativado"}`,
  });
  revalidatePath("/customers");
}
