"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Boxes,
  CreditCard,
  FileText,
  History,
  Home,
  LineChart,
  Lock,
  LogOut,
  Package,
  Receipt,
  Settings,
  ShoppingCart,
  Truck,
  User,
  Users,
  type LucideIcon,
} from "lucide-react";

import { BrandLogo } from "@/components/brand-logo";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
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
import { logout } from "@/front/auth/auth.client";
import type { PermissionKey } from "@/api/lib/permissions";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  requires?: PermissionKey;
};

const navItems: NavItem[] = [
  { href: "/", label: "Início", icon: Home },
  { href: "/sales", label: "Vendas", icon: ShoppingCart },
  { href: "/customers", label: "Clientes", icon: Users },
  { href: "/products", label: "Produtos", icon: Package },
  { href: "/inventory", label: "Estoque", icon: Boxes },
  { href: "/purchases", label: "Compras", icon: Truck },
  { href: "/finance", label: "Financeiro", icon: LineChart, requires: "view_financial" },
  { href: "/expenses", label: "Despesas", icon: Receipt },
  { href: "/payment-methods", label: "Formas de pagamento", icon: CreditCard },
  { href: "/reports", label: "Relatórios", icon: FileText, requires: "view_financial" },
  { href: "/audit", label: "Auditoria", icon: History, requires: "view_audit" },
  { href: "/users", label: "Usuários", icon: Users, requires: "manage_users" },
  { href: "/permissions", label: "Permissões", icon: Lock, requires: "manage_users" },
];

function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

type AppSidebarProps = {
  userId: number;
  userName: string;
  roleName: string;
  hasAvatar: boolean;
  permissionKeys: PermissionKey[];
};

export function AppSidebar({ userId, userName, roleName, hasAvatar, permissionKeys }: AppSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await logout();
    router.push("/login");
  }
  const permissionSet = new Set(permissionKeys);
  const visibleItems = navItems.filter((item) => !item.requires || permissionSet.has(item.requires));

  return (
    <Sidebar collapsible="icon" className="print:hidden">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              render={
                <Link href="/" className="group-data-[collapsible=icon]:justify-center">
                  <div className="group-data-[collapsible=icon]:hidden">
                    <BrandLogo size="sm" />
                  </div>
                  <Image
                    src="/logo-icon.png"
                    alt=""
                    width={32}
                    height={32}
                    className="hidden size-8 shrink-0 group-data-[collapsible=icon]:block"
                    priority
                  />
                </Link>
              }
            />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent className="gap-0 px-2">
        <SidebarMenu>
          {visibleItems.map((item) => (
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
              {hasAvatar ? (
                <Image
                  src={`/api/avatar/${userId}`}
                  alt=""
                  fill
                  className="object-cover"
                  unoptimized
                />
              ) : (
                <Image
                  src="/mascot-entregador.png"
                  alt=""
                  width={80}
                  height={102}
                  className="absolute -top-[16px] -left-[23px] h-auto w-[82px] max-w-none object-cover"
                />
              )}
            </div>
            <div className="flex flex-col gap-0 leading-none group-data-[collapsible=icon]:hidden">
              <span className="text-sm font-medium text-sidebar-foreground">{userName}</span>
              <span className="text-xs text-sidebar-foreground/60">{roleName}</span>
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" side="top" className="w-56">
            <DropdownMenuItem render={<Link href="/profile" />}>
              <User />
              Editar perfil
            </DropdownMenuItem>
            <DropdownMenuItem render={<Link href="/settings" />}>
              <Settings />
              Configurações
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={handleLogout}>
              <LogOut />
              Sair
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
