import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4">
      <p className="text-lg text-muted-foreground">
        Sistema de Vendas e Registro Mensal — em construção
      </p>
      <Button size="lg" nativeButton={false} render={<Link href="/sales/new">Nova venda</Link>} />
      <div className="flex gap-4">
        <Link href="/products" className="text-primary underline">
          Ir para Produtos
        </Link>
        <Link href="/finance" className="text-primary underline">
          Ver resumo financeiro
        </Link>
      </div>
    </div>
  );
}
