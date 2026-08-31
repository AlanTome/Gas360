import { BackButton } from "@/components/back-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { Card } from "@/components/ui/card";

export default function SettingsPage() {
  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center gap-2">
        <BackButton href="/" />
        <h1 className="text-2xl font-semibold">Configurações</h1>
      </div>
      <Card className="flex max-w-md flex-col gap-4 p-6 shadow-sm">
        <div>
          <h2 className="text-sm font-medium">Aparência</h2>
          <p className="text-sm text-muted-foreground">Escolha entre o tema claro ou escuro.</p>
        </div>
        <ThemeToggle />
      </Card>
    </div>
  );
}
