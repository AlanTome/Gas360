"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { formatCurrency } from "@/utils/format-currency";

type MonthlyTrendChartProps = {
  data: Array<{ label: string; revenue: number; netProfit: number }>;
};

const dotStyle = { r: 4, strokeWidth: 2, stroke: "var(--chart-surface)" };

export function MonthlyTrendChart({ data }: MonthlyTrendChartProps) {
  return (
    <div className="h-80 w-full rounded-xl border bg-card p-4 shadow-sm">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
          <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={{ stroke: "var(--chart-axis)" }}
            tick={{ fill: "var(--chart-muted)", fontSize: 12 }}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{ fill: "var(--chart-muted)", fontSize: 12 }}
            tickFormatter={(value: number) => formatCurrency(value)}
            width={90}
          />
          <Tooltip
            formatter={(value, name) => [formatCurrency(Number(value)), String(name)]}
            contentStyle={{
              backgroundColor: "var(--chart-surface)",
              border: "1px solid var(--chart-grid)",
              borderRadius: 8,
            }}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="revenue"
            name="Faturamento"
            stroke="var(--chart-series-1)"
            strokeWidth={2}
            dot={dotStyle}
            activeDot={{ r: 5 }}
          />
          <Line
            type="monotone"
            dataKey="netProfit"
            name="Lucro líquido"
            stroke="var(--chart-series-2)"
            strokeWidth={2}
            dot={dotStyle}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
