"use server";

import { revalidatePath } from "next/cache";

import { getCurrentUserId } from "@/server/lib/current-user";
import { redirectWithToast } from "@/server/lib/redirect-with-toast";

import * as profileService from "./profile.service";

export type ProfileFormState = {
  errors?: Record<string, string[]>;
};

export async function updateProfile(
  _prevState: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  const avatarFile = formData.get("avatar");
  const userId = await getCurrentUserId();

  const result = await profileService.updateProfile(userId, {
    name: formData.get("name"),
    avatarFile: avatarFile instanceof File ? avatarFile : null,
  });

  if (!result.success) {
    return { errors: result.errors };
  }

  revalidatePath("/", "layout");
  redirectWithToast("/profile", "Perfil atualizado com sucesso!");
}
