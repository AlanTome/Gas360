import { db } from "@/server/db/client";
import { logAudit } from "@/server/lib/audit";
import { requireActionPermission } from "@/server/lib/require-action-permission";

import * as productRepository from "./product.repository";
import { productFormSchema } from "./product.schema";

export type ProductServiceResult =
  | { success: true }
  | { success: false; errors: Record<string, string[]> };

export async function createProduct(userId: number, input: unknown): Promise<ProductServiceResult> {
  const parsed = productFormSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten().fieldErrors as Record<string, string[]> };
  }

  await db.transaction(async (tx) => {
    const inserted = await productRepository.insertProduct(
      {
        name: parsed.data.name,
        sku: parsed.data.sku ?? null,
        unit: parsed.data.unit,
        salePrice: parsed.data.salePrice.toFixed(2),
        costPrice: parsed.data.costPrice !== undefined ? parsed.data.costPrice.toFixed(2) : null,
      },
      tx,
    );

    if (parsed.data.initialQuantity) {
      await productRepository.insertInitialStockMovement(
        { productId: inserted.id, quantity: parsed.data.initialQuantity, userId },
        tx,
      );
    }

    await logAudit(
      {
        userId,
        action: "create",
        entityType: "product",
        entityId: inserted.id,
        description: `Produto "${parsed.data.name}" cadastrado`,
      },
      tx,
    );
  });

  return { success: true };
}

export async function updateProduct(id: number, input: unknown): Promise<ProductServiceResult> {
  const parsed = productFormSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten().fieldErrors as Record<string, string[]> };
  }

  const userId = await requireActionPermission("manage_sensitive");

  await productRepository.updateProductRecord(id, {
    name: parsed.data.name,
    sku: parsed.data.sku ?? null,
    unit: parsed.data.unit,
    salePrice: parsed.data.salePrice.toFixed(2),
    costPrice: parsed.data.costPrice !== undefined ? parsed.data.costPrice.toFixed(2) : null,
  });

  await logAudit({
    userId,
    action: "update",
    entityType: "product",
    entityId: id,
    description: `Produto "${parsed.data.name}" atualizado`,
  });

  return { success: true };
}

export async function setProductActive(id: number, active: boolean, name: string): Promise<void> {
  const userId = await requireActionPermission("manage_sensitive");
  await productRepository.setProductActiveRecord(id, active);
  await logAudit({
    userId,
    action: active ? "activate" : "deactivate",
    entityType: "product",
    entityId: id,
    description: `Produto "${name}" ${active ? "ativado" : "inativado"}`,
  });
}
