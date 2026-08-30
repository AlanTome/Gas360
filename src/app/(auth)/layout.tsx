export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-gradient-to-br from-[#071431] via-[#0b3d82] to-[#0f56a8] p-8">
      {children}
    </div>
  );
}
