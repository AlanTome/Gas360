import { Loader2 } from "lucide-react";

export function PageLoading() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8">
      <Loader2 className="size-8 animate-spin text-primary" />
      <p className="text-sm text-muted-foreground">Carregando...</p>
    </div>
  );
}
