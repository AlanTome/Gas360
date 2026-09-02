"use client";

import { fetchGraphQL } from "@/front/lib/graphql-client";
import { fromFieldErrorList, type FieldErrorType } from "@/front/lib/field-errors";

export type SaleFormState = {
  errors?: Record<string, string[]>;
  success?: boolean;
};

type SaleMutationPayload = { success: boolean; errors: FieldErrorType[] | null };

const CREATE_SALE_MUTATION = /* GraphQL */ `
  mutation CreateSale($input: SaleInput!) {
    createSale(input: $input) {
      success
      errors {
        field
        messages
      }
    }
  }
`;

const CANCEL_SALE_MUTATION = /* GraphQL */ `
  mutation CancelSale($id: Int!) {
    cancelSale(id: $id)
  }
`;

export async function createSale(
  _prevState: SaleFormState,
  formData: FormData,
): Promise<SaleFormState> {
  const data = await fetchGraphQL<{ createSale: SaleMutationPayload }>(CREATE_SALE_MUTATION, {
    input: {
      soldAt: formData.get("soldAt"),
      paymentMethodId: formData.get("paymentMethodId"),
      customerId: formData.get("customerId"),
      items: formData.get("items"),
    },
  });

  if (!data.createSale.success) {
    return { errors: fromFieldErrorList(data.createSale.errors) };
  }

  return { success: true };
}

export async function cancelSale(id: number): Promise<void> {
  await fetchGraphQL(CANCEL_SALE_MUTATION, { id });
}
