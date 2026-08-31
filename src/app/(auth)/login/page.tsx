import { redirect } from "next/navigation";
import { LayoutDashboard, Package, ShieldCheck, ShoppingCart, Wallet, type LucideIcon } from "lucide-react";

import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { LoginForm } from "@/features/auth/LoginForm";
import { getSessionUserId } from "@/lib/session";

type Feature = {
  icon: LucideIcon;
  title: string;
  description: string;
};

const features: Feature[] = [
  {
    icon: LayoutDashboard,
    title: "Dashboard completo",
    description: "Acompanhe indicadores e resultados em tempo real",
  },
  {
    icon: ShoppingCart,
    title: "Vendas rápidas",
    description: "Cadastre vendas em poucos cliques",
  },
  {
    icon: Package,
    title: "Estoque inteligente",
    description: "Controle entradas, saídas e níveis de estoque",
  },
  {
    icon: Wallet,
    title: "Financeiro organizado",
    description: "Receitas, despesas e lucros sempre na mão",
  },
];

export default async function LoginPage() {
  const userId = await getSessionUserId();
  if (userId) {
    redirect("/");
  }

  return (
    <>
      <div
        className="hidden w-1/2 flex-col justify-between bg-cover bg-center p-12 lg:flex"
        style={{
          backgroundImage:
            "linear-gradient(115deg, rgba(11,33,53,0.97) 0%, rgba(11,33,53,0.9) 38%, rgba(11,33,53,0.55) 70%, rgba(11,33,53,0.3) 100%), url(/login-bg.jpg)",
        }}
      >
        <div>
          <BrandLogo size="lg" />

          <h2 className="mt-10 text-3xl leading-tight font-bold text-white">
            Gestão completa para sua distribuidora
          </h2>
          <p className="mt-3 max-w-md text-sm text-white/70">
            Controle vendas, estoque, entregas e finanças do seu negócio com praticidade e
            segurança.
          </p>

          <ul className="mt-10 flex flex-col gap-5">
            {features.map((feature) => (
              <li key={feature.title} className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#2f6fed]">
                  <feature.icon className="size-5 text-white" />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-white">{feature.title}</span>
                  <span className="block text-sm text-white/60">{feature.description}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-4">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-[#4d8bff]" />
          <span>
            <span className="block text-sm font-semibold text-white">Seguro e confiável</span>
            <span className="block text-sm text-white/60">
              Seus dados sempre protegidos com tecnologia de ponta.
            </span>
          </span>
        </div>
      </div>

      <div className="relative flex w-full flex-col items-center justify-center bg-background p-8 lg:w-1/2">
        <ThemeToggle className="absolute top-6 right-6" />

        <div className="mb-10 rounded-2xl bg-[#0b2135] px-6 py-4 lg:hidden">
          <BrandLogo size="sm" />
        </div>

        <div className="w-full max-w-sm">
          <h2 className="text-2xl font-bold">Bem-vindo de volta!</h2>
          <p className="mt-1 text-sm text-muted-foreground">Faça login para acessar sua conta</p>

          <div className="mt-8">
            <LoginForm />
          </div>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Não tem uma conta? Fale com o administrador do sistema.
          </p>
        </div>

        <p className="mt-10 text-xs text-muted-foreground">
          Paulinho do Gás © {new Date().getFullYear()} — Todos os direitos reservados
        </p>
      </div>
    </>
  );
}
