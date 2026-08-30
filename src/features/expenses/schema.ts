import { z } from "zod";

export const expenseFormSchema = z.object({
  description: z.string().trim().min(1, "Informe a descrição da despesa"),
  amount: z
    .string()
    .trim()
    .min(1, "Informe o valor")
    .transform((value, ctx) => {
      const parsed = Number(value);
      if (Number.isNaN(parsed) || parsed <= 0) {
        ctx.addIssue({ code: "custom", message: "O valor deve ser maior que zero" });
        return z.NEVER;
      }
      return parsed;
    }),
  expenseDate: z.string().trim().min(1, "Informe a data da despesa"),
});

export type ExpenseFormValues = z.infer<typeof expenseFormSchema>;
