import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";

import { Toaster } from "@/components/ui/sonner";
import { ToastListener } from "@/components/toast-listener";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Paulinho do Gás",
  description: "Gestão de vendas, estoque e financeiro — Paulinho do Gás, entrega rápida e segura",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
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
