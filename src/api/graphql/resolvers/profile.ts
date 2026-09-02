import * as profileRepository from "@/api/features/profile/profile.repository";
import * as profileService from "@/api/features/profile/profile.service";
import { requireUserId, type GraphQLContext } from "@/api/graphql/context";
import { toFieldErrorList } from "@/api/graphql/field-errors";

export const profileResolvers = {
  Query: {
    // Só o próprio usuário pode ver seu perfil (não existe motivo pra
    // ninguém consultar o perfil de outra pessoa por aqui).
    profile: async (_: unknown, args: { userId: number }, context: GraphQLContext) => {
      const currentUserId = requireUserId(context);
      if (currentUserId !== args.userId) {
        throw new Error("Você não tem permissão para acessar isso.");
      }
      const profile = await profileRepository.getProfileByUserId(args.userId);
      return profile ? { ...profile, hasAvatar: profile.hasAvatar !== null } : null;
    },
  },
  Mutation: {
    updateProfile: async (
      _: unknown,
      args: { name: unknown; avatar: { base64: string; mimeType: string } | null },
      context: GraphQLContext,
    ) => {
      const userId = requireUserId(context);

      let avatarFile: File | null = null;
      if (args.avatar) {
        const buffer = Buffer.from(args.avatar.base64, "base64");
        avatarFile = new File([buffer], "avatar", { type: args.avatar.mimeType });
      }

      const result = await profileService.updateProfile(userId, { name: args.name, avatarFile });
      return result.success
        ? { success: true, errors: null }
        : { success: false, errors: toFieldErrorList(result.errors) };
    },
  },
};
