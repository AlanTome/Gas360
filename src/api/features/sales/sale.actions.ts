"use server";

import { revalidatePath } from "next/cache";

import { executeGraphQL } from "@/api/graphql/execute";
import { fromFieldErrorList, type FieldErrorType } from "@/api/graphql/field-errors";
import { redirectWithToast } from "@/api/lib/redirect-with-toast";

export type SaleFormState = {
  errors?: Record<string, string[]>;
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
  const data = await executeGraphQL<{ createSale: SaleMutationPayload }>(CREATE_SALE_MUTATION, {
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

  revalidatePath("/sales");
  revalidatePath("/products");
  revalidatePath("/inventory");
  revalidatePath("/finance");
  redirectWithToast("/sales", "Venda registrada com sucesso!");
}

export async function cancelSale(id: number): Promise<void> {
  await executeGraphQL(CANCEL_SALE_MUTATION, { id });

  revalidatePath("/sales");
  revalidatePath(`/sales/${id}`);
  revalidatePath("/products");
  revalidatePath("/inventory");
  revalidatePath("/finance");
}
