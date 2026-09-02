"use server";

import { redirect } from "next/navigation";

import { executeGraphQL } from "@/api/graphql/execute";
import { fromFieldErrorList, type FieldErrorType } from "@/api/graphql/field-errors";
import { clearSessionCookie, setSessionCookie } from "@/api/lib/session";

export type LoginFormState = {
  errors?: Record<string, string[]>;
};

type LoginMutationPayload = {
  success: boolean;
  errors: FieldErrorType[] | null;
  userId: number | null;
  passwordChangedAt: string | null;
};

const LOGIN_MUTATION = /* GraphQL */ `
  mutation Login($email: String, $password: String) {
    login(email: $email, password: $password) {
      success
      errors {
        field
        messages
      }
      userId
      passwordChangedAt
    }
  }
`;

const LOGOUT_MUTATION = /* GraphQL */ `
  mutation Logout {
    logout
  }
`;

export async function login(_prevState: LoginFormState, formData: FormData): Promise<LoginFormState> {
  const data = await executeGraphQL<{ login: LoginMutationPayload }>(LOGIN_MUTATION, {
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!data.login.success || !data.login.userId || !data.login.passwordChangedAt) {
    return { errors: fromFieldErrorList(data.login.errors) };
  }

  const remember = formData.get("remember") === "on";
  await setSessionCookie(data.login.userId, new Date(data.login.passwordChangedAt), remember);
  redirect("/");
}

export async function logout(): Promise<void> {
  await executeGraphQL(LOGOUT_MUTATION);
  await clearSessionCookie();
  redirect("/login");
}
