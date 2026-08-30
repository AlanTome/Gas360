"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { db } from "@/db/client";
import { customers } from "@/db/schema";
import { redirectWithToast } from "@/lib/redirect-with-toast";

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

  await db.insert(customers).values({
    name: result.data.name,
    phone: result.data.phone ?? null,
    address: result.data.address ?? null,
    cpf: result.data.cpf ?? null,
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

  await db
    .update(customers)
    .set({
      name: result.data.name,
      phone: result.data.phone ?? null,
      address: result.data.address ?? null,
      cpf: result.data.cpf ?? null,
    })
    .where(eq(customers.id, id));

  revalidatePath("/customers");
  redirectWithToast("/customers", "Cliente atualizado com sucesso!");
}

export async function setCustomerActive(id: number, active: boolean): Promise<void> {
  await db.update(customers).set({ active }).where(eq(customers.id, id));
  revalidatePath("/customers");
}
