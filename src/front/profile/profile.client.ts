"use client";

import { fetchGraphQL } from "@/front/lib/graphql-client";
import { fromFieldErrorList, type FieldErrorType } from "@/front/lib/field-errors";

export type ProfileFormState = {
  errors?: Record<string, string[]>;
  success?: boolean;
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

function bufferToBase64(buffer: ArrayBuffer): string {
  let binary = "";
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export async function updateProfile(
  _prevState: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  const avatarFile = formData.get("avatar");
  let avatar: { base64: string; mimeType: string } | null = null;

  if (avatarFile instanceof File && avatarFile.size > 0) {
    const buffer = await avatarFile.arrayBuffer();
    avatar = { base64: bufferToBase64(buffer), mimeType: avatarFile.type };
  }

  const data = await fetchGraphQL<{ updateProfile: ProfileMutationPayload }>(UPDATE_PROFILE_MUTATION, {
    name: formData.get("name"),
    avatar,
  });

  if (!data.updateProfile.success) {
    return { errors: fromFieldErrorList(data.updateProfile.errors) };
  }

  return { success: true };
}
