"use server";

import { revalidatePath } from "next/cache";

import { executeGraphQL } from "@/api/graphql/execute";
import { fromFieldErrorList, type FieldErrorType } from "@/api/graphql/field-errors";

export type CustomerFormState = {
  errors?: Record<string, string[]>;
  success?: boolean;
};

type CustomerMutationPayload = { success: boolean; errors: FieldErrorType[] | null };

const CREATE_CUSTOMER_MUTATION = /* GraphQL */ `
  mutation CreateCustomer($input: CustomerInput!) {
    createCustomer(input: $input) {
      success
      errors {
        field
        messages
      }
    }
  }
`;

const UPDATE_CUSTOMER_MUTATION = /* GraphQL */ `
  mutation UpdateCustomer($id: Int!, $input: CustomerInput!) {
    updateCustomer(id: $id, input: $input) {
      success
      errors {
        field
        messages
      }
    }
  }
`;

const SET_CUSTOMER_ACTIVE_MUTATION = /* GraphQL */ `
  mutation SetCustomerActive($id: Int!, $active: Boolean!, $name: String!) {
    setCustomerActive(id: $id, active: $active, name: $name)
  }
`;

function customerInputFromFormData(formData: FormData) {
  return {
    name: formData.get("name"),
    phone: formData.get("phone"),
    address: formData.get("address"),
    cpf: formData.get("cpf"),
  };
}

export async function createCustomer(
  _prevState: CustomerFormState,
  formData: FormData,
): Promise<CustomerFormState> {
  const data = await executeGraphQL<{ createCustomer: CustomerMutationPayload }>(
    CREATE_CUSTOMER_MUTATION,
    { input: customerInputFromFormData(formData) },
  );

  if (!data.createCustomer.success) {
    return { errors: fromFieldErrorList(data.createCustomer.errors) };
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
  const data = await executeGraphQL<{ updateCustomer: CustomerMutationPayload }>(
    UPDATE_CUSTOMER_MUTATION,
    { id, input: customerInputFromFormData(formData) },
  );

  if (!data.updateCustomer.success) {
    return { errors: fromFieldErrorList(data.updateCustomer.errors) };
  }

  revalidatePath("/customers");
  return { success: true };
}

export async function setCustomerActive(id: number, active: boolean, name: string): Promise<void> {
  await executeGraphQL(SET_CUSTOMER_ACTIVE_MUTATION, { id, active, name });
  revalidatePath("/customers");
}
