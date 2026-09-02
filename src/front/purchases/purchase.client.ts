"use client";

import { fetchGraphQL } from "@/front/lib/graphql-client";
import { fromFieldErrorList, type FieldErrorType } from "@/front/lib/field-errors";

export type PurchaseFormState = {
  errors?: Record<string, string[]>;
  success?: boolean;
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
  const data = await fetchGraphQL<{ createPurchase: PurchaseMutationPayload }>(CREATE_PURCHASE_MUTATION, {
    input: {
      supplierName: formData.get("supplierName"),
      purchasedAt: formData.get("purchasedAt"),
      items: formData.get("items"),
    },
  });

  if (!data.createPurchase.success) {
    return { errors: fromFieldErrorList(data.createPurchase.errors) };
  }

  return { success: true };
}
