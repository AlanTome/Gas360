import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4">
      <p className="text-lg text-muted-foreground">
        Sistema de Vendas e Registro Mensal — em construção
      </p>
      <Link href="/products" className="text-primary underline">
        Ir para Produtos
      </Link>
    </div>
  );
}
