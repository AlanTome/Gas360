"use client";

import { Eye, EyeOff, Lock, User } from "lucide-react";
import { useActionState, useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";

import { login, type LoginFormState } from "./actions";

const initialState: LoginFormState = {};

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(login, initialState);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={formAction} className="flex w-full max-w-md flex-col gap-3 sm:gap-5">
      <div className="flex flex-col gap-1">
        <div className="relative">
          <User className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground sm:left-5 sm:size-6" />
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="Usuário"
            autoFocus
            className="h-12 rounded-full border border-[#bdc3c7] bg-[#f0f3f7] pl-12 text-base text-foreground shadow-md focus-visible:ring-2 focus-visible:ring-[#1a3e6d]/40 sm:h-14 sm:pl-14 sm:text-lg"
          />
        </div>
        {state.errors?.email && (
          <p className="px-4 text-sm text-orange-200">{state.errors.email[0]}</p>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <div className="relative">
          <Lock className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground sm:left-5 sm:size-6" />
          <Input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            placeholder="Senha"
            className="h-12 rounded-full border border-[#bdc3c7] bg-[#f0f3f7] pr-12 pl-12 text-base text-foreground shadow-md focus-visible:ring-2 focus-visible:ring-[#1a3e6d]/40 sm:h-14 sm:pr-14 sm:pl-14 sm:text-lg"
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            className="absolute top-1/2 right-4 -translate-y-1/2 cursor-pointer text-muted-foreground sm:right-5"
            aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
          >
            {showPassword ? (
              <EyeOff className="size-5 sm:size-6" />
            ) : (
              <Eye className="size-5 sm:size-6" />
            )}
          </button>
        </div>
        {state.errors?.password && (
          <p className="px-4 text-sm text-orange-200">{state.errors.password[0]}</p>
        )}
      </div>

      <label className="flex cursor-pointer items-center gap-2 px-1 text-sm text-white/80 select-none">
        <Checkbox name="remember" defaultChecked className="border-white/60 bg-white/10" />
        Lembrar de mim
      </label>

      <Button
        type="submit"
        disabled={isPending}
        className="h-12 rounded-full bg-[#e67e22] text-base font-semibold text-white shadow-md hover:bg-[#d16f1a] sm:h-14 sm:text-lg"
      >
        {isPending ? "Entrando..." : "Confirmar"}
      </Button>
    </form>
  );
}
