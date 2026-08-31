"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Boxes,
  CreditCard,
  FileText,
  History,
  Home,
  LineChart,
  LogOut,
  Package,
  Receipt,
  ShoppingCart,
  Truck,
  Users,
  type LucideIcon,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { logout } from "@/features/auth/actions";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

const navItems: NavItem[] = [
  { href: "/", label: "Início", icon: Home },
  { href: "/sales", label: "Vendas", icon: ShoppingCart },
  { href: "/customers", label: "Clientes", icon: Users },
  { href: "/products", label: "Produtos", icon: Package },
  { href: "/inventory", label: "Estoque", icon: Boxes },
  { href: "/purchases", label: "Compras", icon: Truck },
  { href: "/finance", label: "Financeiro", icon: LineChart },
  { href: "/expenses", label: "Despesas", icon: Receipt },
  { href: "/payment-methods", label: "Formas de pagamento", icon: CreditCard },
  { href: "/reports", label: "Relatórios", icon: FileText },
  { href: "/audit", label: "Auditoria", icon: History },
];

function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

type AppSidebarProps = {
  userName: string;
};

export function AppSidebar({ userName }: AppSidebarProps) {
  const pathname = usePathname();

  return (
    <Sidebar collapsible="icon" className="print:hidden">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              render={
                <Link href="/">
                  <Image
                    src="/logo-icon.png"
                    alt=""
                    width={32}
                    height={32}
                    className="size-8 shrink-0"
                    priority
                  />
                  <div className="flex flex-col gap-0.5 leading-none group-data-[collapsible=icon]:hidden">
                    <span className="font-semibold text-sidebar-foreground">
                      Paulinho do Gás
                    </span>
                    <span className="text-xs text-sidebar-foreground/60">
                      Entrega rápida e segura
                    </span>
                  </div>
                </Link>
              }
            />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent className="gap-0 px-2">
        <SidebarMenu>
          {navItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                isActive={isActivePath(pathname, item.href)}
                tooltip={item.label}
                render={
                  <Link href={item.href}>
                    <item.icon />
                    <span>{item.label}</span>
                  </Link>
                }
              />
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <DropdownMenu>
          <DropdownMenuTrigger className="flex w-full cursor-pointer items-center gap-2 rounded-lg p-2 text-left hover:bg-sidebar-accent group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0">
            <div className="relative size-9 shrink-0 overflow-hidden rounded-full bg-sidebar-accent">
              <Image
                src="/mascot-entregador.png"
                alt=""
                width={80}
                height={102}
                className="absolute -top-[16px] -left-[23px] h-auto w-[82px] max-w-none object-cover"
              />
            </div>
            <div className="flex flex-col gap-0 leading-none group-data-[collapsible=icon]:hidden">
              <span className="text-sm font-medium text-sidebar-foreground">{userName}</span>
              <span className="text-xs text-sidebar-foreground/60">Administrador</span>
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" side="top" className="w-56">
            <DropdownMenuItem variant="destructive" onClick={() => logout()}>
              <LogOut />
              Sair
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
