import { TrendingDown, TrendingUp, type LucideIcon } from "lucide-react";

type StatCardProps = {
  label: string;
  value: string;
  icon: LucideIcon;
  iconClassName: string;
  trendPercent?: number | null;
  helper?: string;
};

export function StatCard({ label, value, icon: Icon, iconClassName, trendPercent, helper }: StatCardProps) {
  const trendIsPositive = trendPercent !== undefined && trendPercent !== null && trendPercent >= 0;

  return (
    <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm">
      <div className="flex items-center gap-2">
        <div className={`flex size-9 shrink-0 items-center justify-center rounded-full ${iconClassName}`}>
          <Icon className="size-4 text-white" />
        </div>
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{label}</p>
      </div>
      <p className="text-2xl font-semibold">{value}</p>
      {(helper || (trendPercent !== undefined && trendPercent !== null)) && (
        <div className="flex items-center gap-2 text-xs">
          {trendPercent !== undefined && trendPercent !== null && (
            <span
              className={`flex items-center gap-0.5 font-medium ${
                trendIsPositive ? "text-emerald-600" : "text-destructive"
              }`}
            >
              {trendIsPositive ? (
                <TrendingUp className="size-3.5" />
              ) : (
                <TrendingDown className="size-3.5" />
              )}
              {trendIsPositive ? "+" : ""}
              {trendPercent.toFixed(0)}%
            </span>
          )}
          {helper && <span className="text-muted-foreground">{helper}</span>}
        </div>
      )}
    </div>
  );
}
