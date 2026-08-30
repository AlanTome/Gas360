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
    <div className="flex w-full max-w-5xl flex-col items-center justify-center gap-6 sm:flex-row sm:items-end sm:gap-16">
      <div className="flex flex-col items-center gap-2 text-center sm:gap-3 sm:items-start sm:text-left">
        <Image
          src="/logo-icon.png"
          alt="Paulinho do Gás"
          width={120}
          height={120}
          className="h-16 w-16 sm:h-[120px] sm:w-[120px]"
          priority
        />
        <div>
          <h1 className="text-3xl leading-tight font-bold tracking-tight text-white sm:text-5xl">
            PAULINHO
            <br />
            GÁS
          </h1>
          <p className="mt-1 text-xs font-normal tracking-wide text-[#298089] sm:mt-2 sm:text-base">
            ENTREGA RÁPIDA E SEGURA
          </p>
        </div>
      </div>
      <div className="flex flex-col items-center gap-2 sm:gap-4">
        <Image
          src="/mascot-entregador.png"
          alt=""
          width={200}
          height={255}
          className="pointer-events-none h-[110px] w-auto select-none sm:h-[255px]"
          priority
        />
        <LoginForm />
      </div>
    </div>
  );
}
