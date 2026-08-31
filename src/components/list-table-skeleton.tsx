"use client";

import { useListNavigation } from "@/components/list-navigation-provider";
import { Skeleton } from "@/components/ui/skeleton";

type ListTableSkeletonProps = {
  rows?: number;
};

/**
 * Overlay de skeleton mostrado sobre a tabela enquanto uma busca/paginação
 * está pendente (ver ListNavigationProvider). Precisa ficar dentro de um
 * ancestral com "relative" para o posicionamento absoluto funcionar.
 */
export function ListTableSkeleton({ rows = 6 }: ListTableSkeletonProps) {
  const { isPending } = useListNavigation();

  if (!isPending) return null;

  return (
    <div className="absolute inset-0 z-10 flex flex-col gap-3 rounded-lg bg-card p-4">
      {Array.from({ length: rows }).map((_, index) => (
        <Skeleton key={index} className="h-10 w-full" />
      ))}
    </div>
  );
}
