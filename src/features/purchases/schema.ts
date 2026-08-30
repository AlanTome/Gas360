import { z } from "zod";

const purchaseItemSchema = z.object({
  productId: z.number().int().positive(),
  quantity: z.number().int().positive(),
  unitCost: z.number().positive(),
});

export const purchaseFormSchema = z.object({
  supplierName: z.string().trim().min(1, "Informe o fornecedor"),
  purchasedAt: z.string().trim().min(1, "Informe a data da compra"),
  items: z.string().transform((value, ctx) => {
    let parsed: unknown;
    try {
      parsed = JSON.parse(value);
    } catch {
      ctx.addIssue({ code: "custom", message: "Itens inválidos" });
      return z.NEVER;
    }

    const result = z.array(purchaseItemSchema).min(1, "Adicione pelo menos um item").safeParse(parsed);
    if (!result.success) {
      ctx.addIssue({ code: "custom", message: "Adicione pelo menos um item válido" });
      return z.NEVER;
    }

    return result.data;
  }),
});

export type PurchaseFormValues = z.infer<typeof purchaseFormSchema>;
export type PurchaseFormItem = z.infer<typeof purchaseItemSchema>;
