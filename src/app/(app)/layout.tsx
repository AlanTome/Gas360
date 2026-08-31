import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";

import { AppSidebar } from "@/components/app-sidebar";
import { Button } from "@/components/ui/button";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { db } from "@/db/client";
import { users } from "@/db/schema";
import { logout } from "@/features/auth/actions";
import { getSessionUserId } from "@/lib/session";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const userId = await getSessionUserId();
  if (!userId) {
    redirect("/login");
  }

  const [user] = await db.select({ name: users.name }).from(users).where(eq(users.id, userId));

  return (
    <TooltipProvider>
      <SidebarProvider>
        <AppSidebar userName={user?.name ?? "Usuário"} />
        <SidebarInset>
          <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b bg-card px-4 print:hidden">
            <SidebarTrigger />
            <form action={logout}>
              <Button variant="ghost" size="sm" type="submit">
                Sair
              </Button>
            </form>
          </header>
          <div className="flex flex-1 flex-col">{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
