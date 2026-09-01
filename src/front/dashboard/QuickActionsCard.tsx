import Link from "next/link";
import { Receipt, ShoppingCart, Truck, UserPlus, type LucideIcon } from "lucide-react";

type QuickAction = {
  href: string;
  label: string;
  icon: LucideIcon;
  primary?: boolean;
};

const actions: QuickAction[] = [
  { href: "/sales/new", label: "Nova venda", icon: ShoppingCart, primary: true },
  { href: "/customers?new=1", label: "Novo cliente", icon: UserPlus },
  { href: "/products?new=1", label: "Novo produto", icon: Receipt },
  { href: "/expenses?new=1", label: "Registrar despesa", icon: Receipt },
  { href: "/purchases/new", label: "Nova compra", icon: Truck },
];

export function QuickActionsCard() {
  return (
    <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm">
      <h2 className="text-sm font-semibold">Ações rápidas</h2>
      <div className="flex flex-col gap-1.5">
        {actions.map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className={
              action.primary
                ? "flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                : "flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-muted"
            }
          >
            <action.icon className="size-4" />
            {action.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
