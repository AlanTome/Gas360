"use client";

import { Eye, EyeOff, Lock, User } from "lucide-react";
import { useActionState, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { login, type LoginFormState } from "./actions";

const initialState: LoginFormState = {};

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(login, initialState);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={formAction} className="flex w-full max-w-sm flex-col gap-4">
      <div className="flex flex-col gap-1">
        <div className="relative">
          <User className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="E-mail"
            autoFocus
            className="h-12 rounded-full border-none bg-white pl-12 text-base text-foreground shadow-md focus-visible:ring-2 focus-visible:ring-sky-400"
          />
        </div>
        {state.errors?.email && (
          <p className="px-4 text-sm text-orange-200">{state.errors.email[0]}</p>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <div className="relative">
          <Lock className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            placeholder="Senha"
            className="h-12 rounded-full border-none bg-white pr-12 pl-12 text-base text-foreground shadow-md focus-visible:ring-2 focus-visible:ring-sky-400"
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            className="absolute top-1/2 right-4 -translate-y-1/2 text-muted-foreground"
            aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
          >
            {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
          </button>
        </div>
        {state.errors?.password && (
          <p className="px-4 text-sm text-orange-200">{state.errors.password[0]}</p>
        )}
      </div>

      <Button
        type="submit"
        disabled={isPending}
        className="h-12 rounded-full bg-[#f88f16] text-base font-semibold text-white shadow-md hover:bg-[#e07f0f]"
      >
        {isPending ? "Entrando..." : "Confirmar"}
      </Button>
    </form>
  );
}
