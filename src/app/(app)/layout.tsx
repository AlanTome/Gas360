import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";

import { AppSidebar } from "@/components/app-sidebar";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { db } from "@/server/db/client";
import { roles, users } from "@/server/db/schema";
import { getUserPermissionKeys } from "@/server/features/permissions/permission.repository";
import { getSessionUserId } from "@/server/lib/session";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const userId = await getSessionUserId();
  if (!userId) {
    redirect("/login");
  }

  const [[user], permissionKeys] = await Promise.all([
    db
      .select({ name: users.name, avatarImage: users.avatarImage, roleName: roles.name })
      .from(users)
      .innerJoin(roles, eq(roles.id, users.roleId))
      .where(eq(users.id, userId)),
    getUserPermissionKeys(userId),
  ]);

  return (
    <TooltipProvider>
      <SidebarProvider>
        <AppSidebar
          userId={userId}
          userName={user?.name ?? "Usuário"}
          roleName={user?.roleName ?? ""}
          hasAvatar={user?.avatarImage != null}
          permissionKeys={[...permissionKeys]}
        />
        <SidebarInset>
          <header className="flex h-14 shrink-0 items-center gap-2 border-b bg-card px-4 print:hidden">
            <SidebarTrigger />
          </header>
          <div className="flex flex-1 flex-col">{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
