import * as profileRepository from "./profile.repository";
import { profileNameSchema } from "./profile.schema";

const MAX_AVATAR_SIZE = 2 * 1024 * 1024;
const ALLOWED_AVATAR_TYPES = ["image/png", "image/jpeg", "image/webp"];

export type ProfileServiceResult =
  | { success: true }
  | { success: false; errors: Record<string, string[]> };

export async function updateProfile(
  userId: number,
  input: { name: unknown; avatarFile: File | null },
): Promise<ProfileServiceResult> {
  const nameResult = profileNameSchema.safeParse(input.name);
  if (!nameResult.success) {
    return { success: false, errors: { name: nameResult.error.flatten().formErrors } };
  }

  const updates: { name: string; avatarImage?: Buffer; avatarMimeType?: string } = {
    name: nameResult.data,
  };

  if (input.avatarFile && input.avatarFile.size > 0) {
    if (!ALLOWED_AVATAR_TYPES.includes(input.avatarFile.type)) {
      return { success: false, errors: { avatar: ["Envie uma imagem PNG, JPEG ou WebP."] } };
    }
    if (input.avatarFile.size > MAX_AVATAR_SIZE) {
      return { success: false, errors: { avatar: ["A imagem deve ter no máximo 2 MB."] } };
    }
    updates.avatarImage = Buffer.from(await input.avatarFile.arrayBuffer());
    updates.avatarMimeType = input.avatarFile.type;
  }

  await profileRepository.updateUserProfile(userId, updates);

  return { success: true };
}
