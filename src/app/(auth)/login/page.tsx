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
    <div className="flex w-full max-w-2xl flex-col items-center justify-center gap-10 sm:flex-row sm:gap-12">
      <div className="flex flex-col items-center gap-2 text-center sm:items-start sm:text-left">
        <Image src="/logo-icon.png" alt="Paulinho do Gás" width={80} height={80} priority />
        <div>
          <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-white">
            PAULINHO
            <br />
            GÁS
          </h1>
          <p className="mt-1 text-sm font-semibold tracking-wide text-orange-400">
            ENTREGA RÁPIDA E SEGURA
          </p>
        </div>
      </div>
      <LoginForm />
    </div>
  );
}
