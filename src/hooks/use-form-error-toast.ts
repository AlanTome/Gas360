"use client";

import { useEffect } from "react";
import { toast } from "sonner";

/**
 * Mostra um toast sempre que o estado de um useActionState trouxer erros de
 * validação — reforça a mensagem que já aparece embaixo de cada campo, para
 * o usuário perceber de cara que o envio falhou.
 */
export function useFormErrorToast(
  errors: Record<string, string[]> | undefined,
  message = "Verifique os campos destacados.",
) {
  useEffect(() => {
    if (errors && Object.keys(errors).length > 0) {
      toast.error(message);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [errors]);
}
