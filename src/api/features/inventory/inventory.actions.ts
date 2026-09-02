"use server";

import { revalidatePath } from "next/cache";

import { executeGraphQL } from "@/api/graphql/execute";
import { fromFieldErrorList, type FieldErrorType } from "@/api/graphql/field-errors";

export type InventoryAdjustmentFormState = {
  errors?: Record<string, string[]>;
  success?: boolean;
};

type InventoryAdjustmentMutationPayload = { success: boolean; errors: FieldErrorType[] | null };

const CREATE_INVENTORY_ADJUSTMENT_MUTATION = /* GraphQL */ `
  mutation CreateInventoryAdjustment($input: InventoryAdjustmentInput!) {
    createInventoryAdjustment(input: $input) {
      success
      errors {
        field
        messages
      }
    }
  }
`;

export async function createInventoryAdjustment(
  _prevState: InventoryAdjustmentFormState,
  formData: FormData,
): Promise<InventoryAdjustmentFormState> {
  const data = await executeGraphQL<{ createInventoryAdjustment: InventoryAdjustmentMutationPayload }>(
    CREATE_INVENTORY_ADJUSTMENT_MUTATION,
    {
      input: {
        productId: formData.get("productId"),
        direction: formData.get("direction"),
        quantity: formData.get("quantity"),
        reason: formData.get("reason"),
      },
    },
  );

  if (!data.createInventoryAdjustment.success) {
    return { errors: fromFieldErrorList(data.createInventoryAdjustment.errors) };
  }

  revalidatePath("/inventory");
  revalidatePath("/products");
  return { success: true };
}
