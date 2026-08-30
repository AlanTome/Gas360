"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";

import { db } from "@/db/client";
import { users } from "@/db/schema";
import { verifyPassword } from "@/lib/password";
import { clearSessionCookie, setSessionCookie } from "@/lib/session";

import { loginFormSchema } from "./schema";

export type LoginFormState = {
  errors?: Record<string, string[]>;
};

export async function login(_prevState: LoginFormState, formData: FormData): Promise<LoginFormState> {
  const result = loginFormSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!result.success) {
    return { errors: result.error.flatten().fieldErrors as Record<string, string[]> };
  }

  const [user] = await db.select().from(users).where(eq(users.email, result.data.email));

  if (!user || !verifyPassword(result.data.password, user.passwordHash)) {
    return { errors: { password: ["E-mail ou senha incorretos."] } };
  }

  const remember = formData.get("remember") === "on";
  await setSessionCookie(user.id, remember);
  redirect("/");
}

export async function logout(): Promise<void> {
  await clearSessionCookie();
  redirect("/login");
}
