import { z } from "zod";

const saleItemSchema = z.object({
  productId: z.number().int().positive(),
  quantity: z.number().int().positive(),
  unitPrice: z.number().positive(),
});

export const saleFormSchema = z.object({
  soldAt: z.string().trim().min(1, "Informe a data da venda"),
  paymentMethodId: z.coerce.number().int().positive("Selecione a forma de pagamento"),
  customerId: z
    .string()
    .trim()
    .nullish()
    .transform((value) => (value ? value : undefined))
    .transform((value, ctx) => {
      if (value === undefined) return undefined;
      const parsed = Number(value);
      if (!Number.isInteger(parsed) || parsed <= 0) {
        ctx.addIssue({ code: "custom", message: "Cliente inválido" });
        return z.NEVER;
      }
      return parsed;
    }),
  items: z.string().transform((value, ctx) => {
    let parsed: unknown;
    try {
      parsed = JSON.parse(value);
    } catch {
      ctx.addIssue({ code: "custom", message: "Itens inválidos" });
      return z.NEVER;
    }

    const result = z.array(saleItemSchema).min(1, "Adicione pelo menos um item").safeParse(parsed);
    if (!result.success) {
      ctx.addIssue({ code: "custom", message: "Adicione pelo menos um item válido" });
      return z.NEVER;
    }

    return result.data;
  }),
});

export type SaleFormValues = z.infer<typeof saleFormSchema>;
export type SaleFormItem = z.infer<typeof saleItemSchema>;
