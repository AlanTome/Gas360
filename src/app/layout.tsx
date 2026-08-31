import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";

import { Toaster } from "@/components/ui/sonner";
import { ToastListener } from "@/components/toast-listener";

export const metadata: Metadata = {
  title: "Paulinho do Gás",
  description: "Gestão de vendas, estoque e financeiro — Paulinho do Gás, entrega rápida e segura",
};

const themeInitScript = `
  try {
    var theme = localStorage.getItem("theme");
    if (theme === "dark" || (!theme && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
      document.documentElement.classList.add("dark");
    }
  } catch (e) {}
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full">
        {children}
        <Toaster position="top-right" />
        <Suspense fallback={null}>
          <ToastListener />
        </Suspense>
      </body>
    </html>
  );
}
