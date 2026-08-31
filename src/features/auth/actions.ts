"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";

import { db } from "@/db/client";
import { users } from "@/db/schema";
import { hashPassword, verifyPassword } from "@/lib/password";
import { clearSessionCookie, setSessionCookie } from "@/lib/session";

import { loginFormSchema } from "./schema";

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000;

// Usado quando o e-mail não existe, pra rodar o mesmo cálculo de hash (lento
// de propósito) que rodaria pra um e-mail real — sem isso, a resposta pra um
// e-mail inexistente volta mais rápido que pra uma senha errada, dando pra
// descobrir por tempo de resposta quais e-mails têm conta.
const DUMMY_PASSWORD_HASH = hashPassword("senha-falsa-so-para-igualar-o-tempo-de-resposta");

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

  if (user?.lockedUntil && user.lockedUntil.getTime() > Date.now()) {
    const minutesLeft = Math.ceil((user.lockedUntil.getTime() - Date.now()) / 60000);
    return {
      errors: {
        password: [
          `Muitas tentativas incorretas. Tente novamente em ${minutesLeft} minuto${minutesLeft === 1 ? "" : "s"}.`,
        ],
      },
    };
  }

  const passwordMatches = verifyPassword(result.data.password, user?.passwordHash ?? DUMMY_PASSWORD_HASH);

  if (!user || !passwordMatches) {
    if (user) {
      const attempts = user.failedLoginAttempts + 1;
      const shouldLock = attempts >= MAX_FAILED_ATTEMPTS;
      await db
        .update(users)
        .set({
          failedLoginAttempts: shouldLock ? 0 : attempts,
          lockedUntil: shouldLock ? new Date(Date.now() + LOCKOUT_DURATION_MS) : null,
        })
        .where(eq(users.id, user.id));
    }
    return { errors: { password: ["E-mail ou senha incorretos."] } };
  }

  if (user.failedLoginAttempts > 0 || user.lockedUntil) {
    await db
      .update(users)
      .set({ failedLoginAttempts: 0, lockedUntil: null })
      .where(eq(users.id, user.id));
  }

  const remember = formData.get("remember") === "on";
  await setSessionCookie(user.id, user.passwordChangedAt, remember);
  redirect("/");
}

export async function logout(): Promise<void> {
  await clearSessionCookie();
  redirect("/login");
}
