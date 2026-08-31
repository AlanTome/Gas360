import { Montserrat } from "next/font/google";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "700"],
});

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${montserrat.className} flex min-h-svh`}>{children}</div>;
}
