"use client";

import { useActionState, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useFormErrorToast } from "@/hooks/use-form-error-toast";
import { formatCpf } from "@/utils/format-cpf";
import { formatPhone } from "@/utils/format-phone";

import type { CustomerFormState } from "@/server/features/customers/customer.actions";

type CustomerFormValues = {
  name: string;
  phone: string | null;
  address: string | null;
  cpf: string | null;
};

type CustomerFormProps = {
  action: (state: CustomerFormState, formData: FormData) => Promise<CustomerFormState>;
  customer?: CustomerFormValues;
  submitLabel: string;
  onSuccess?: () => void;
};

const initialState: CustomerFormState = {};

export function CustomerForm({ action, customer, submitLabel, onSuccess }: CustomerFormProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  useFormErrorToast(state.errors);
  const [phone, setPhone] = useState(() => formatPhone(customer?.phone ?? ""));
  const [cpf, setCpf] = useState(() => formatCpf(customer?.cpf ?? ""));

  useEffect(() => {
    if (state.success) {
      onSuccess?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  return (
    <form action={formAction} className="flex max-w-md flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="name">Nome</Label>
        <Input id="name" name="name" defaultValue={customer?.name} placeholder="Nome do cliente" />
        {state.errors?.name && <p className="text-sm text-destructive">{state.errors.name[0]}</p>}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="phone">Telefone (opcional)</Label>
        <Input
          id="phone"
          name="phone"
          value={phone}
          onChange={(event) => setPhone(formatPhone(event.target.value))}
          placeholder="(00) 00000-0000"
        />
        {state.errors?.phone && <p className="text-sm text-destructive">{state.errors.phone[0]}</p>}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="address">Endereço (opcional)</Label>
        <Input
          id="address"
          name="address"
          defaultValue={customer?.address ?? ""}
          placeholder="Rua, número, bairro"
        />
        {state.errors?.address && (
          <p className="text-sm text-destructive">{state.errors.address[0]}</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="cpf">CPF (opcional)</Label>
        <Input
          id="cpf"
          name="cpf"
          value={cpf}
          onChange={(event) => setCpf(formatCpf(event.target.value))}
          placeholder="000.000.000-00"
        />
        {state.errors?.cpf && <p className="text-sm text-destructive">{state.errors.cpf[0]}</p>}
      </div>

      <Button type="submit" disabled={isPending}>
        {isPending ? "Salvando..." : submitLabel}
      </Button>
    </form>
  );
}
