"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { db } from "@/db/client";
import { users } from "@/db/schema";
import { getCurrentUserId } from "@/lib/current-user";
import { redirectWithToast } from "@/lib/redirect-with-toast";

const MAX_AVATAR_SIZE = 2 * 1024 * 1024;
const ALLOWED_AVATAR_TYPES = ["image/png", "image/jpeg", "image/webp"];

const nameSchema = z.string().trim().min(1, "Informe o nome").max(120, "Nome muito longo");

export type ProfileFormState = {
  errors?: Record<string, string[]>;
};

export async function updateProfile(
  _prevState: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  const nameResult = nameSchema.safeParse(formData.get("name"));
  if (!nameResult.success) {
    return { errors: { name: nameResult.error.flatten().formErrors } };
  }

  const avatarFile = formData.get("avatar");
  const updates: { name: string; avatarImage?: Buffer; avatarMimeType?: string } = {
    name: nameResult.data,
  };

  if (avatarFile instanceof File && avatarFile.size > 0) {
    if (!ALLOWED_AVATAR_TYPES.includes(avatarFile.type)) {
      return { errors: { avatar: ["Envie uma imagem PNG, JPEG ou WebP."] } };
    }
    if (avatarFile.size > MAX_AVATAR_SIZE) {
      return { errors: { avatar: ["A imagem deve ter no máximo 2 MB."] } };
    }
    updates.avatarImage = Buffer.from(await avatarFile.arrayBuffer());
    updates.avatarMimeType = avatarFile.type;
  }

  const userId = await getCurrentUserId();
  await db.update(users).set(updates).where(eq(users.id, userId));

  revalidatePath("/", "layout");
  redirectWithToast("/profile", "Perfil atualizado com sucesso!");
}
