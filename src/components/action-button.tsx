"use client";

import { useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

type ActionButtonProps = {
  action: () => Promise<void>;
  label: string;
  successMessage: string;
  variant?: "outline" | "ghost" | "default";
};

export function ActionButton({ action, label, successMessage, variant = "ghost" }: ActionButtonProps) {
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    startTransition(async () => {
      try {
        await action();
        toast.success(successMessage);
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Não foi possível concluir a ação. Tente novamente.",
        );
      }
    });
  }

  return (
    <Button variant={variant} size="sm" onClick={handleClick} disabled={isPending}>
      {isPending ? "Aguarde..." : label}
    </Button>
  );
}
