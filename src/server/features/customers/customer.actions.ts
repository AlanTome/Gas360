"use server";

import { revalidatePath } from "next/cache";

import { getCurrentUserId } from "@/server/lib/current-user";

import * as customerService from "./customer.service";

export type CustomerFormState = {
  errors?: Record<string, string[]>;
  success?: boolean;
};

export async function createCustomer(
  _prevState: CustomerFormState,
  formData: FormData,
): Promise<CustomerFormState> {
  const userId = await getCurrentUserId();
  const result = await customerService.createCustomer(userId, {
    name: formData.get("name"),
    phone: formData.get("phone"),
    address: formData.get("address"),
    cpf: formData.get("cpf"),
  });

  if (!result.success) {
    return { errors: result.errors };
  }

  revalidatePath("/customers");
  revalidatePath("/sales/new");
  return { success: true };
}

export async function updateCustomer(
  id: number,
  _prevState: CustomerFormState,
  formData: FormData,
): Promise<CustomerFormState> {
  const userId = await getCurrentUserId();
  const result = await customerService.updateCustomer(userId, id, {
    name: formData.get("name"),
    phone: formData.get("phone"),
    address: formData.get("address"),
    cpf: formData.get("cpf"),
  });

  if (!result.success) {
    return { errors: result.errors };
  }

  revalidatePath("/customers");
  return { success: true };
}

export async function setCustomerActive(id: number, active: boolean, name: string): Promise<void> {
  await customerService.setCustomerActive(id, active, name);
  revalidatePath("/customers");
}
