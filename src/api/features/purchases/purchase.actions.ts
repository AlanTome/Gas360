"use server";

import { revalidatePath } from "next/cache";

import { executeGraphQL } from "@/api/graphql/execute";
import { fromFieldErrorList, type FieldErrorType } from "@/api/graphql/field-errors";
import { redirectWithToast } from "@/api/lib/redirect-with-toast";

export type PurchaseFormState = {
  errors?: Record<string, string[]>;
};

type PurchaseMutationPayload = {
  success: boolean;
  errors: FieldErrorType[] | null;
  purchaseId: number | null;
};

const CREATE_PURCHASE_MUTATION = /* GraphQL */ `
  mutation CreatePurchase($input: PurchaseInput!) {
    createPurchase(input: $input) {
      success
      errors {
        field
        messages
      }
      purchaseId
    }
  }
`;

export async function createPurchase(
  _prevState: PurchaseFormState,
  formData: FormData,
): Promise<PurchaseFormState> {
  const data = await executeGraphQL<{ createPurchase: PurchaseMutationPayload }>(CREATE_PURCHASE_MUTATION, {
    input: {
      supplierName: formData.get("supplierName"),
      purchasedAt: formData.get("purchasedAt"),
      items: formData.get("items"),
    },
  });

  if (!data.createPurchase.success) {
    return { errors: fromFieldErrorList(data.createPurchase.errors) };
  }

  revalidatePath("/purchases");
  revalidatePath("/products");
  revalidatePath("/inventory");
  redirectWithToast("/purchases", "Compra registrada com sucesso!");
}
