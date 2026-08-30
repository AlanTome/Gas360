"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { db } from "@/db/client";
import { inventoryMovements, products } from "@/db/schema";
import { getCurrentUserId } from "@/lib/current-user";
import { redirectWithToast } from "@/lib/redirect-with-toast";

import { productFormSchema, type ProductFormValues } from "./schema";

export type ProductFormState = {
  errors?: Record<string, string[]>;
  message?: string;
};

type ParsedProductForm =
  | { success: true; data: ProductFormValues }
  | { success: false; errors: Record<string, string[]> };

function parseProductForm(formData: FormData): ParsedProductForm {
  const result = productFormSchema.safeParse({
    name: formData.get("name"),
    sku: formData.get("sku"),
    unit: formData.get("unit"),
    salePrice: formData.get("salePrice"),
    costPrice: formData.get("costPrice"),
  });

  if (!result.success) {
    return {
      success: false,
      errors: result.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  return { success: true, data: result.data };
}

export async function createProduct(
  _prevState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  const parsed = parseProductForm(formData);
  if (!parsed.success) {
    return { errors: parsed.errors };
  }

  const initialQuantity = parsed.data.initialQuantity;

  await db.transaction(async (tx) => {
    const [inserted] = await tx
      .insert(products)
      .values({
        name: parsed.data.name,
        sku: parsed.data.sku ?? null,
        unit: parsed.data.unit,
        salePrice: parsed.data.salePrice.toFixed(2),
        costPrice: parsed.data.costPrice !== undefined ? parsed.data.costPrice.toFixed(2) : null,
      })
      .returning();

    if (initialQuantity) {
      const userId = await getCurrentUserId();
      await tx.insert(inventoryMovements).values({
        productId: inserted.id,
        type: "adjustment",
        quantity: initialQuantity,
        reason: "Estoque inicial",
        userId,
      });
    }
  });

  revalidatePath("/products");
  revalidatePath("/inventory");
  redirectWithToast("/products", "Produto cadastrado com sucesso!");
}

export async function updateProduct(
  id: number,
  _prevState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  const parsed = parseProductForm(formData);
  if (!parsed.success) {
    return { errors: parsed.errors };
  }

  await db
    .update(products)
    .set({
      name: parsed.data.name,
      sku: parsed.data.sku ?? null,
      unit: parsed.data.unit,
      salePrice: parsed.data.salePrice.toFixed(2),
      costPrice: parsed.data.costPrice !== undefined ? parsed.data.costPrice.toFixed(2) : null,
    })
    .where(eq(products.id, id));

  revalidatePath("/products");
  redirectWithToast("/products", "Produto atualizado com sucesso!");
}

export async function setProductActive(id: number, active: boolean): Promise<void> {
  await db.update(products).set({ active }).where(eq(products.id, id));
  revalidatePath("/products");
}
