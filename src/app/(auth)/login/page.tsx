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
    <div className="flex w-full max-w-3xl flex-col items-center justify-center gap-8 sm:flex-row sm:items-end sm:gap-10">
      <div className="flex flex-col items-center gap-2 text-center sm:items-start sm:text-left">
        <Image src="/logo-icon.png" alt="Paulinho do Gás" width={80} height={80} priority />
        <div>
          <h1 className="text-[28px] leading-tight font-bold tracking-tight text-white">
            PAULINHO
            <br />
            GÁS
          </h1>
          <p className="mt-1 text-xs font-normal tracking-wide text-[#298089]">
            ENTREGA RÁPIDA E SEGURA
          </p>
        </div>
      </div>
      <div className="flex flex-col items-center gap-2">
        <Image
          src="/mascot-entregador.png"
          alt=""
          width={130}
          height={166}
          className="pointer-events-none select-none"
          priority
        />
        <LoginForm />
      </div>
    </div>
  );
}
