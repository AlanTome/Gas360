"use server";

import { revalidatePath } from "next/cache";

import { executeGraphQL } from "@/api/graphql/execute";
import { fromFieldErrorList, type FieldErrorType } from "@/api/graphql/field-errors";

export type UserFormState = {
  errors?: Record<string, string[]>;
  success?: boolean;
};

type UserMutationPayload = { success: boolean; errors: FieldErrorType[] | null };

const CREATE_USER_MUTATION = /* GraphQL */ `
  mutation CreateUser($input: CreateUserInput!) {
    createUser(input: $input) {
      success
      errors {
        field
        messages
      }
    }
  }
`;

const UPDATE_USER_MUTATION = /* GraphQL */ `
  mutation UpdateUser($id: Int!, $input: UpdateUserInput!) {
    updateUser(id: $id, input: $input) {
      success
      errors {
        field
        messages
      }
    }
  }
`;

export async function createUser(
  _prevState: UserFormState,
  formData: FormData,
): Promise<UserFormState> {
  const data = await executeGraphQL<{ createUser: UserMutationPayload }>(CREATE_USER_MUTATION, {
    input: {
      name: formData.get("name"),
      email: formData.get("email"),
      password: formData.get("password"),
      roleId: formData.get("roleId"),
    },
  });

  if (!data.createUser.success) {
    return { errors: fromFieldErrorList(data.createUser.errors) };
  }

  revalidatePath("/users");
  return { success: true };
}

export async function updateUser(
  id: number,
  _prevState: UserFormState,
  formData: FormData,
): Promise<UserFormState> {
  const data = await executeGraphQL<{ updateUser: UserMutationPayload }>(UPDATE_USER_MUTATION, {
    id,
    input: {
      name: formData.get("name"),
      email: formData.get("email"),
      roleId: formData.get("roleId"),
      password: formData.get("password"),
    },
  });

  if (!data.updateUser.success) {
    return { errors: fromFieldErrorList(data.updateUser.errors) };
  }

  revalidatePath("/users");
  return { success: true };
}
