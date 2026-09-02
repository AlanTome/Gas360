import { BackButton } from "@/components/back-button";
import { Card } from "@/components/ui/card";
import { ProfileForm } from "@/front/profile/ProfileForm";
import type { getProfileByUserId } from "@/api/features/profile/profile.repository";
import { executeGraphQL } from "@/api/graphql/execute";
import { getCurrentUserId } from "@/api/lib/current-user";

export const dynamic = "force-dynamic";

const PROFILE_QUERY = /* GraphQL */ `
  query Profile($userId: Int!) {
    profile(userId: $userId) {
      id
      name
      email
      hasAvatar
      roleName
    }
  }
`;

type ProfileQueryResult = {
  profile: NonNullable<Awaited<ReturnType<typeof getProfileByUserId>>> & { hasAvatar: boolean };
};

export default async function ProfilePage() {
  const userId = await getCurrentUserId();
  const { profile: user } = await executeGraphQL<ProfileQueryResult>(PROFILE_QUERY, { userId });

  return (
    <div className="flex flex-col gap-6 p-8">
      <div>
        <div className="flex items-center gap-2">
          <BackButton />
          <h1 className="text-2xl font-semibold">Meu perfil</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          {user.email} · {user.roleName}
        </p>
      </div>
      <Card className="p-6 shadow-sm">
        <ProfileForm userId={user.id} name={user.name} hasAvatar={user.hasAvatar} />
      </Card>
    </div>
  );
}
