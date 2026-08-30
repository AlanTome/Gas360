import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
      <p className="text-lg text-muted-foreground">Bem-vindo! O que você quer fazer?</p>
      <Button size="lg" nativeButton={false} render={<Link href="/sales/new">Nova venda</Link>} />
    </div>
  );
}
