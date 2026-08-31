"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";

type BackButtonProps = {
  /** Rota específica para voltar. Se omitido, usa o histórico do navegador. */
  href?: string;
};

export function BackButton({ href }: BackButtonProps) {
  const router = useRouter();

  if (href) {
    return (
      <Button
        variant="ghost"
        size="sm"
        nativeButton={false}
        render={
          <Link href={href}>
            <ArrowLeft />
            Voltar
          </Link>
        }
      />
    );
  }

  return (
    <Button variant="ghost" size="sm" onClick={() => router.back()}>
      <ArrowLeft />
      Voltar
    </Button>
  );
}
