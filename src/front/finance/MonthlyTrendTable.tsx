import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency } from "@/utils/format-currency";

export type MonthlyTrendMonth = {
  year: number;
  month: number;
  label: string;
  revenue: number;
  netProfit: number;
};

type MonthlyTrendTableProps = {
  months: MonthlyTrendMonth[];
};

export function MonthlyTrendTable({ months }: MonthlyTrendTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Mês</TableHead>
          <TableHead>Faturamento</TableHead>
          <TableHead>Lucro líquido</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {months.map((month) => (
          <TableRow key={`${month.year}-${month.month}`}>
            <TableCell className="font-medium">{month.label}</TableCell>
            <TableCell className="tabular-nums">{formatCurrency(month.revenue)}</TableCell>
            <TableCell className="tabular-nums">{formatCurrency(month.netProfit)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
