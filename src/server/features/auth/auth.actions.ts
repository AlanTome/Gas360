"use server";

import { redirect } from "next/navigation";

import { clearSessionCookie, setSessionCookie } from "@/server/lib/session";

import * as authService from "./auth.service";

export type LoginFormState = {
  errors?: Record<string, string[]>;
};

export async function login(_prevState: LoginFormState, formData: FormData): Promise<LoginFormState> {
  const result = await authService.login({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!result.success) {
    return { errors: result.errors };
  }

  const remember = formData.get("remember") === "on";
  await setSessionCookie(result.userId, result.passwordChangedAt, remember);
  redirect("/");
}

export async function logout(): Promise<void> {
  await clearSessionCookie();
  redirect("/login");
}
