import Image from "next/image";

type BrandLogoProps = {
  size?: "sm" | "lg";
};

export function BrandLogo({ size = "lg" }: BrandLogoProps) {
  const iconSize = size === "lg" ? 80 : 32;

  return (
    <div className="flex items-center gap-4">
      <Image src="/logo-icon.png" alt="" width={iconSize} height={iconSize} priority />
      <div className="flex flex-col gap-1 leading-none">
        <span className={size === "lg" ? "text-3xl font-bold text-white" : "text-sm font-bold text-sidebar-foreground"}>
          GÁS PAULINHO
        </span>
        <span
          className={
            size === "lg"
              ? "flex items-center gap-2.5 text-[#4d8bff]"
              : "flex items-center gap-1.5 text-[#4d8bff]"
          }
        >
          <span className={size === "lg" ? "h-px w-6 bg-current" : "h-px w-2.5 bg-current"} />
          <span className={size === "lg" ? "text-lg font-semibold" : "text-[10px] font-semibold"}>
            DO GÁS
          </span>
          <span className={size === "lg" ? "h-px w-6 bg-current" : "h-px w-2.5 bg-current"} />
        </span>
      </div>
    </div>
  );
}
