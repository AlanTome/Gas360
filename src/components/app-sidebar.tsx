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
  Package,
  Receipt,
  ShoppingCart,
  Truck,
  Users,
  type LucideIcon,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

const overviewItems: NavItem[] = [
  { href: "/", label: "Início", icon: Home },
  { href: "/finance", label: "Financeiro", icon: LineChart },
  { href: "/reports", label: "Relatórios", icon: FileText },
];

const operationsItems: NavItem[] = [
  { href: "/sales", label: "Vendas", icon: ShoppingCart },
  { href: "/purchases", label: "Compras", icon: Truck },
];

const registryItems: NavItem[] = [
  { href: "/customers", label: "Clientes", icon: Users },
  { href: "/products", label: "Produtos", icon: Package },
  { href: "/inventory", label: "Estoque", icon: Boxes },
  { href: "/payment-methods", label: "Formas de pagamento", icon: CreditCard },
  { href: "/expenses", label: "Despesas", icon: Receipt },
];

const systemItems: NavItem[] = [{ href: "/audit", label: "Auditoria", icon: History }];

function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavGroup({
  label,
  items,
  pathname,
}: {
  label: string;
  items: NavItem[];
  pathname: string;
}) {
  return (
    <SidebarGroup>
      <SidebarGroupLabel>{label}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => (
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
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

export function AppSidebar() {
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
                    <span className="font-semibold">Paulinho do Gás</span>
                    <span className="text-xs text-muted-foreground">Entrega rápida e segura</span>
                  </div>
                </Link>
              }
            />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavGroup label="Visão geral" items={overviewItems} pathname={pathname} />
        <NavGroup label="Operações" items={operationsItems} pathname={pathname} />
        <NavGroup label="Cadastros" items={registryItems} pathname={pathname} />
        <NavGroup label="Sistema" items={systemItems} pathname={pathname} />
      </SidebarContent>
    </Sidebar>
  );
}
