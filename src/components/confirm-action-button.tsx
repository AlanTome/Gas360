"use client";

import { useTransition } from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

type ConfirmActionButtonProps = {
  action: () => Promise<void>;
  label: string;
  title: string;
  description: string;
  successMessage: string;
  confirmLabel?: string;
  variant?: "outline" | "ghost" | "destructive";
  size?: "sm" | "default";
};

export function ConfirmActionButton({
  action,
  label,
  title,
  description,
  successMessage,
  confirmLabel = "Confirmar",
  variant = "ghost",
  size = "sm",
}: ConfirmActionButtonProps) {
  const [isPending, startTransition] = useTransition();

  function handleConfirm() {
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
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant={variant} size={size} />}>
        {label}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Voltar</AlertDialogCancel>
          <AlertDialogAction onClick={handleConfirm} disabled={isPending}>
            {isPending ? "Aguarde..." : confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
