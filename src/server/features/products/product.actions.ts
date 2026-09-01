"use server";

import { revalidatePath } from "next/cache";

import { getCurrentUserId } from "@/server/lib/current-user";

import * as productService from "./product.service";

export type ProductFormState = {
  errors?: Record<string, string[]>;
  message?: string;
  success?: boolean;
};

export async function createProduct(
  _prevState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  const userId = await getCurrentUserId();
  const result = await productService.createProduct(userId, {
    name: formData.get("name"),
    sku: formData.get("sku"),
    unit: formData.get("unit"),
    salePrice: formData.get("salePrice"),
    costPrice: formData.get("costPrice"),
  });

  if (!result.success) {
    return { errors: result.errors };
  }

  revalidatePath("/products");
  revalidatePath("/inventory");
  return { success: true };
}

export async function updateProduct(
  id: number,
  _prevState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  const result = await productService.updateProduct(id, {
    name: formData.get("name"),
    sku: formData.get("sku"),
    unit: formData.get("unit"),
    salePrice: formData.get("salePrice"),
    costPrice: formData.get("costPrice"),
  });

  if (!result.success) {
    return { errors: result.errors };
  }

  revalidatePath("/products");
  return { success: true };
}

export async function setProductActive(id: number, active: boolean, name: string): Promise<void> {
  await productService.setProductActive(id, active, name);
  revalidatePath("/products");
}
