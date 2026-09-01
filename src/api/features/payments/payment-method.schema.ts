import { z } from "zod";

export const paymentMethodFormSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome"),
  feePercentage: z
    .string()
    .trim()
    .min(1, "Informe a taxa (pode ser 0)")
    .transform((value, ctx) => {
      const parsed = Number(value);
      if (Number.isNaN(parsed) || parsed < 0 || parsed > 100) {
        ctx.addIssue({ code: "custom", message: "A taxa deve ser um número entre 0 e 100" });
        return z.NEVER;
      }
      return parsed;
    }),
});

export type PaymentMethodFormValues = z.infer<typeof paymentMethodFormSchema>;
