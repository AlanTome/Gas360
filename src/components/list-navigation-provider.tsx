"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { createContext, useContext, useTransition, type ReactNode } from "react";

type ListNavigationContextValue = {
  isPending: boolean;
  navigate: (url: string) => void;
};

const ListNavigationContext = createContext<ListNavigationContextValue | null>(null);

export function useListNavigation() {
  const context = useContext(ListNavigationContext);
  if (!context) {
    throw new Error("useListNavigation deve ser usado dentro de <ListNavigationProvider>");
  }
  return context;
}

type ListNavigationProviderProps = {
  children: ReactNode;
};

/**
 * Navegações de busca/paginação só trocam searchParams na mesma rota, então o
 * loading.tsx do segmento não é acionado. Este provider expõe um estado de
 * pendência via useTransition para os filtros/paginação mostrarem um loading
 * próprio enquanto os novos dados são buscados no servidor.
 */
export function ListNavigationProvider({ children }: ListNavigationProviderProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function navigate(url: string) {
    startTransition(() => {
      router.push(url);
    });
  }

  return (
    <ListNavigationContext.Provider value={{ isPending, navigate }}>
      <div className="relative flex flex-col gap-6">
        {children}
        {isPending && (
          <div className="absolute inset-0 z-10 flex items-center justify-center rounded-lg bg-background/70 backdrop-blur-[1px]">
            <Loader2 className="size-6 animate-spin text-primary" />
          </div>
        )}
      </div>
    </ListNavigationContext.Provider>
  );
}
