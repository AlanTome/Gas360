"use server";

import { revalidatePath } from "next/cache";

import { executeGraphQL } from "@/api/graphql/execute";
import { fromFieldErrorList, type FieldErrorType } from "@/api/graphql/field-errors";

export type ProductFormState = {
  errors?: Record<string, string[]>;
  message?: string;
  success?: boolean;
};

type ProductMutationPayload = { success: boolean; errors: FieldErrorType[] | null };

const CREATE_PRODUCT_MUTATION = /* GraphQL */ `
  mutation CreateProduct($input: ProductInput!) {
    createProduct(input: $input) {
      success
      errors {
        field
        messages
      }
    }
  }
`;

const UPDATE_PRODUCT_MUTATION = /* GraphQL */ `
  mutation UpdateProduct($id: Int!, $input: ProductInput!) {
    updateProduct(id: $id, input: $input) {
      success
      errors {
        field
        messages
      }
    }
  }
`;

const SET_PRODUCT_ACTIVE_MUTATION = /* GraphQL */ `
  mutation SetProductActive($id: Int!, $active: Boolean!, $name: String!) {
    setProductActive(id: $id, active: $active, name: $name)
  }
`;

export async function createProduct(
  _prevState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  const data = await executeGraphQL<{ createProduct: ProductMutationPayload }>(CREATE_PRODUCT_MUTATION, {
    input: {
      name: formData.get("name"),
      sku: formData.get("sku"),
      unit: formData.get("unit"),
      salePrice: formData.get("salePrice"),
      costPrice: formData.get("costPrice"),
    },
  });

  if (!data.createProduct.success) {
    return { errors: fromFieldErrorList(data.createProduct.errors) };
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
  const data = await executeGraphQL<{ updateProduct: ProductMutationPayload }>(UPDATE_PRODUCT_MUTATION, {
    id,
    input: {
      name: formData.get("name"),
      sku: formData.get("sku"),
      unit: formData.get("unit"),
      salePrice: formData.get("salePrice"),
      costPrice: formData.get("costPrice"),
    },
  });

  if (!data.updateProduct.success) {
    return { errors: fromFieldErrorList(data.updateProduct.errors) };
  }

  revalidatePath("/products");
  return { success: true };
}

export async function setProductActive(id: number, active: boolean, name: string): Promise<void> {
  await executeGraphQL(SET_PRODUCT_ACTIVE_MUTATION, { id, active, name });
  revalidatePath("/products");
}
