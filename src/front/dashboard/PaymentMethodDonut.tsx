"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import { formatCurrency } from "@/utils/format-currency";

const SERIES_COLORS = ["#2a78d6", "#eb6834", "#1baf7a", "#4a3aa7"];

type PaymentMethodDonutProps = {
  data: Array<{ paymentMethodId: number; paymentMethodName: string; total: number }>;
};

export function PaymentMethodDonut({ data }: PaymentMethodDonutProps) {
  const grandTotal = data.reduce((sum, item) => sum + item.total, 0);

  if (data.length === 0) {
    return <p className="text-sm text-muted-foreground">Nenhuma venda hoje ainda.</p>;
  }

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <div className="mx-auto h-48 w-48 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="total"
              nameKey="paymentMethodName"
              innerRadius="65%"
              outerRadius="100%"
              paddingAngle={2}
              stroke="#fcfcfb"
              strokeWidth={2}
              isAnimationActive={false}
            >
              {data.map((entry, index) => (
                <Cell key={entry.paymentMethodId} fill={SERIES_COLORS[index % SERIES_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value) => formatCurrency(Number(value))}
              contentStyle={{
                backgroundColor: "var(--chart-surface)",
                border: "1px solid var(--chart-grid)",
                borderRadius: 8,
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="flex flex-1 flex-col gap-2">
        {data.map((item, index) => (
          <div key={item.paymentMethodId} className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2">
              <span
                className="size-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: SERIES_COLORS[index % SERIES_COLORS.length] }}
              />
              {item.paymentMethodName}
            </span>
            <span className="flex items-center gap-2 tabular-nums">
              <span className="font-medium">{formatCurrency(item.total)}</span>
              <span className="w-10 text-right text-muted-foreground">
                {grandTotal > 0 ? Math.round((item.total / grandTotal) * 100) : 0}%
              </span>
            </span>
          </div>
        ))}
        <div className="mt-1 flex items-center justify-between border-t pt-2 text-sm font-medium">
          <span>Total</span>
          <span>{formatCurrency(grandTotal)}</span>
        </div>
      </div>
    </div>
  );
}
