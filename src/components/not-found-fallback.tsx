import Link from "next/link";

import { Button } from "@/components/ui/button";

export function NotFoundFallback() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-2xl font-semibold">Página não encontrada</h1>
      <p className="max-w-md text-sm text-muted-foreground">
        O endereço acessado não existe ou foi removido.
      </p>
      <Button nativeButton={false} render={<Link href="/">Voltar ao início</Link>} />
    </div>
  );
}
