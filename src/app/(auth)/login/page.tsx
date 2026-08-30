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
    <div className="flex w-full max-w-4xl flex-col items-center gap-10 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
      <div className="flex flex-col items-center gap-3 text-center sm:items-start sm:text-left">
        <Image src="/logo-icon.png" alt="Paulinho do Gás" width={96} height={96} priority />
        <div>
          <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-white sm:text-4xl">
            PAULINHO
            <br />
            DO GÁS
          </h1>
          <p className="mt-1 text-sm font-semibold tracking-wide text-sky-300 sm:text-base">
            ENTREGA RÁPIDA E SEGURA
          </p>
        </div>
      </div>
      <LoginForm />
    </div>
  );
}
