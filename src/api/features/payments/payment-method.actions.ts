"use server";

import { revalidatePath } from "next/cache";

import { executeGraphQL } from "@/api/graphql/execute";
import { fromFieldErrorList, type FieldErrorType } from "@/api/graphql/field-errors";

export type PaymentMethodFormState = {
  errors?: Record<string, string[]>;
  success?: boolean;
};

type PaymentMethodMutationPayload = { success: boolean; errors: FieldErrorType[] | null };

const CREATE_PAYMENT_METHOD_MUTATION = /* GraphQL */ `
  mutation CreatePaymentMethod($input: PaymentMethodInput!) {
    createPaymentMethod(input: $input) {
      success
      errors {
        field
        messages
      }
    }
  }
`;

const UPDATE_PAYMENT_METHOD_MUTATION = /* GraphQL */ `
  mutation UpdatePaymentMethod($id: Int!, $input: PaymentMethodInput!) {
    updatePaymentMethod(id: $id, input: $input) {
      success
      errors {
        field
        messages
      }
    }
  }
`;

const SET_PAYMENT_METHOD_ACTIVE_MUTATION = /* GraphQL */ `
  mutation SetPaymentMethodActive($id: Int!, $active: Boolean!, $name: String!) {
    setPaymentMethodActive(id: $id, active: $active, name: $name)
  }
`;

export async function createPaymentMethod(
  _prevState: PaymentMethodFormState,
  formData: FormData,
): Promise<PaymentMethodFormState> {
  const data = await executeGraphQL<{ createPaymentMethod: PaymentMethodMutationPayload }>(
    CREATE_PAYMENT_METHOD_MUTATION,
    { input: { name: formData.get("name"), feePercentage: formData.get("feePercentage") } },
  );

  if (!data.createPaymentMethod.success) {
    return { errors: fromFieldErrorList(data.createPaymentMethod.errors) };
  }

  revalidatePath("/payment-methods");
  return { success: true };
}

export async function updatePaymentMethod(
  id: number,
  _prevState: PaymentMethodFormState,
  formData: FormData,
): Promise<PaymentMethodFormState> {
  const data = await executeGraphQL<{ updatePaymentMethod: PaymentMethodMutationPayload }>(
    UPDATE_PAYMENT_METHOD_MUTATION,
    { id, input: { name: formData.get("name"), feePercentage: formData.get("feePercentage") } },
  );

  if (!data.updatePaymentMethod.success) {
    return { errors: fromFieldErrorList(data.updatePaymentMethod.errors) };
  }

  revalidatePath("/payment-methods");
  return { success: true };
}

export async function setPaymentMethodActive(id: number, active: boolean, name: string): Promise<void> {
  await executeGraphQL(SET_PAYMENT_METHOD_ACTIVE_MUTATION, { id, active, name });
  revalidatePath("/payment-methods");
}
