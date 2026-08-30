export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-[#0a2455] bg-gradient-to-br from-[#0c2b63] to-[#0a2455] p-8">
      {children}
    </div>
  );
}
