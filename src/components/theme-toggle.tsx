"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

type ThemeToggleProps = {
  className?: string;
};

export function ThemeToggle({ className }: ThemeToggleProps) {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    // Lê o estado real do DOM (definido pelo script anti-flash antes da hidratação),
    // já que o servidor sempre renderiza "claro" por padrão para não divergir do HTML inicial.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  function setTheme(dark: boolean) {
    setIsDark(dark);
    document.documentElement.classList.toggle("dark", dark);
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {
      // localStorage indisponível (modo privado, etc.) — a preferência só não persiste
    }
  }

  return (
    <div className={cn("inline-flex items-center gap-0.5 rounded-full border bg-muted p-1", className)}>
      <button
        type="button"
        onClick={() => setTheme(false)}
        aria-label="Tema claro"
        aria-pressed={!isDark}
        className={cn(
          "flex size-8 cursor-pointer items-center justify-center rounded-full transition-colors",
          !isDark && "bg-background shadow-sm",
        )}
      >
        <Sun className="size-4 text-amber-500" />
      </button>
      <button
        type="button"
        onClick={() => setTheme(true)}
        aria-label="Tema escuro"
        aria-pressed={isDark}
        className={cn(
          "flex size-8 cursor-pointer items-center justify-center rounded-full transition-colors",
          isDark && "bg-background shadow-sm",
        )}
      >
        <Moon className="size-4 text-muted-foreground" />
      </button>
    </div>
  );
}
