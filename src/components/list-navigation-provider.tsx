"use client";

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
 * pendência via useTransition para os filtros/tabela/paginação mostrarem um
 * loading próprio (ver ListTableSkeleton) enquanto os novos dados são
 * buscados no servidor.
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
      <div className="flex flex-col gap-6">{children}</div>
    </ListNavigationContext.Provider>
  );
}
