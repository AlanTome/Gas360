"use server";

import { revalidatePath } from "next/cache";

import { executeGraphQL } from "@/api/graphql/execute";
import { fromFieldErrorList, type FieldErrorType } from "@/api/graphql/field-errors";

export type RoleFormState = {
  errors?: Record<string, string[]>;
};

type RoleMutationPayload = { success: boolean; errors: FieldErrorType[] | null };

const CREATE_ROLE_MUTATION = /* GraphQL */ `
  mutation CreateRole($name: String!) {
    createRole(name: $name) {
      success
      errors {
        field
        messages
      }
    }
  }
`;

const DELETE_ROLE_MUTATION = /* GraphQL */ `
  mutation DeleteRole($roleId: Int!) {
    deleteRole(roleId: $roleId)
  }
`;

const SET_ROLE_PERMISSION_MUTATION = /* GraphQL */ `
  mutation SetRolePermission($roleId: Int!, $permissionId: Int!, $enabled: Boolean!) {
    setRolePermission(roleId: $roleId, permissionId: $permissionId, enabled: $enabled)
  }
`;

export async function createRole(
  _prevState: RoleFormState,
  formData: FormData,
): Promise<RoleFormState> {
  const nameValue = formData.get("name");
  const data = await executeGraphQL<{ createRole: RoleMutationPayload }>(CREATE_ROLE_MUTATION, {
    name: typeof nameValue === "string" ? nameValue : "",
  });

  if (!data.createRole.success) {
    return { errors: fromFieldErrorList(data.createRole.errors) };
  }

  revalidatePath("/permissions");
  return {};
}

export async function deleteRole(roleId: number): Promise<void> {
  await executeGraphQL(DELETE_ROLE_MUTATION, { roleId });
  revalidatePath("/permissions");
}

export async function setRolePermission(
  roleId: number,
  permissionId: number,
  enabled: boolean,
): Promise<void> {
  await executeGraphQL(SET_ROLE_PERMISSION_MUTATION, { roleId, permissionId, enabled });
  revalidatePath("/permissions");
  revalidatePath("/", "layout");
}
