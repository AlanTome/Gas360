"use client";

import { fetchGraphQL } from "@/front/lib/graphql-client";
import { fromFieldErrorList, type FieldErrorType } from "@/front/lib/field-errors";

export type LoginFormState = {
  errors?: Record<string, string[]>;
  success?: boolean;
};

type LoginMutationPayload = { success: boolean; errors: FieldErrorType[] | null };

const LOGIN_MUTATION = /* GraphQL */ `
  mutation Login($email: String, $password: String, $remember: Boolean) {
    login(email: $email, password: $password, remember: $remember) {
      success
      errors {
        field
        messages
      }
    }
  }
`;

const LOGOUT_MUTATION = /* GraphQL */ `
  mutation Logout {
    logout
  }
`;

export async function login(_prevState: LoginFormState, formData: FormData): Promise<LoginFormState> {
  const data = await fetchGraphQL<{ login: LoginMutationPayload }>(LOGIN_MUTATION, {
    email: formData.get("email"),
    password: formData.get("password"),
    remember: formData.get("remember") === "on",
  });

  if (!data.login.success) {
    return { errors: fromFieldErrorList(data.login.errors) };
  }

  return { success: true };
}

export async function logout(): Promise<void> {
  await fetchGraphQL(LOGOUT_MUTATION);
}
