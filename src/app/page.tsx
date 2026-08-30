import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4">
      <p className="text-lg text-muted-foreground">
        Sistema de Vendas e Registro Mensal — em construção
      </p>
      <Button size="lg" render={<Link href="/sales/new">Nova venda</Link>} />
      <Link href="/products" className="text-primary underline">
        Ir para Produtos
      </Link>
    </div>
  );
}
