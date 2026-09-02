"use server";

import { revalidatePath } from "next/cache";

import { executeGraphQL } from "@/api/graphql/execute";
import { fromFieldErrorList, type FieldErrorType } from "@/api/graphql/field-errors";
import { redirectWithToast } from "@/api/lib/redirect-with-toast";

export type ProfileFormState = {
  errors?: Record<string, string[]>;
};

type ProfileMutationPayload = { success: boolean; errors: FieldErrorType[] | null };

const UPDATE_PROFILE_MUTATION = /* GraphQL */ `
  mutation UpdateProfile($name: String, $avatar: AvatarInput) {
    updateProfile(name: $name, avatar: $avatar) {
      success
      errors {
        field
        messages
      }
    }
  }
`;

export async function updateProfile(
  _prevState: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  const avatarFile = formData.get("avatar");
  let avatar: { base64: string; mimeType: string } | null = null;

  if (avatarFile instanceof File && avatarFile.size > 0) {
    const buffer = Buffer.from(await avatarFile.arrayBuffer());
    avatar = { base64: buffer.toString("base64"), mimeType: avatarFile.type };
  }

  const data = await executeGraphQL<{ updateProfile: ProfileMutationPayload }>(UPDATE_PROFILE_MUTATION, {
    name: formData.get("name"),
    avatar,
  });

  if (!data.updateProfile.success) {
    return { errors: fromFieldErrorList(data.updateProfile.errors) };
  }

  revalidatePath("/", "layout");
  redirectWithToast("/profile", "Perfil atualizado com sucesso!");
}
