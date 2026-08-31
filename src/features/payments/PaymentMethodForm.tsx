"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useFormErrorToast } from "@/hooks/use-form-error-toast";

import type { PaymentMethodFormState } from "./actions";

type PaymentMethodFormValues = {
  name: string;
  feePercentage: string;
};

type PaymentMethodFormProps = {
  action: (state: PaymentMethodFormState, formData: FormData) => Promise<PaymentMethodFormState>;
  paymentMethod?: PaymentMethodFormValues;
  submitLabel: string;
};

const initialState: PaymentMethodFormState = {};

export function PaymentMethodForm({ action, paymentMethod, submitLabel }: PaymentMethodFormProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  useFormErrorToast(state.errors);

  return (
    <form action={formAction} className="flex max-w-md flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="name">Nome</Label>
        <Input id="name" name="name" defaultValue={paymentMethod?.name} placeholder="Pix" />
        {state.errors?.name && <p className="text-sm text-destructive">{state.errors.name[0]}</p>}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="feePercentage">Taxa (%)</Label>
        <Input
          id="feePercentage"
          name="feePercentage"
          inputMode="decimal"
          defaultValue={paymentMethod?.feePercentage ?? "0"}
          placeholder="0"
        />
        {state.errors?.feePercentage && (
          <p className="text-sm text-destructive">{state.errors.feePercentage[0]}</p>
        )}
      </div>

      <Button type="submit" disabled={isPending}>
        {isPending ? "Salvando..." : submitLabel}
      </Button>
    </form>
  );
}
