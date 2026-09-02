"use client";

import { BackButton } from "@/components/back-button";
import { Card } from "@/components/ui/card";
import { useGraphQLQuery } from "@/front/lib/use-graphql-query";

import { ProfileForm } from "./ProfileForm";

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
  profile: { id: number; name: string; email: string; hasAvatar: boolean; roleName: string } | null;
};

type ProfilePageClientProps = {
  userId: number;
};

export function ProfilePageClient({ userId }: ProfilePageClientProps) {
  const { data } = useGraphQLQuery<ProfileQueryResult>(PROFILE_QUERY, { userId });
  const user = data?.profile;

  return (
    <div className="flex flex-col gap-6 p-8">
      <div>
        <div className="flex items-center gap-2">
          <BackButton />
          <h1 className="text-2xl font-semibold">Meu perfil</h1>
        </div>
        {user && (
          <p className="text-sm text-muted-foreground">
            {user.email} · {user.roleName}
          </p>
        )}
      </div>
      {user && (
        <Card className="p-6 shadow-sm">
          <ProfileForm userId={user.id} name={user.name} hasAvatar={user.hasAvatar} />
        </Card>
      )}
    </div>
  );
}
