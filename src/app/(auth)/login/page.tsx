import Image from "next/image";
import { redirect } from "next/navigation";

import { LoginForm } from "@/features/auth/LoginForm";
import { getSessionUserId } from "@/lib/session";

export default async function LoginPage() {
  const userId = await getSessionUserId();
  if (userId) {
    redirect("/");
  }

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-6">
      <div className="flex flex-col items-center gap-2">
        <Image src="/logo-icon.png" alt="Paulinho do Gás" width={56} height={56} priority />
        <div className="text-center">
          <h1 className="text-lg font-semibold">Paulinho do Gás</h1>
          <p className="text-sm text-muted-foreground">Entre para acessar o sistema</p>
        </div>
      </div>
      <LoginForm />
    </div>
  );
}
