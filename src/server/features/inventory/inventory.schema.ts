import { z } from "zod";

export const inventoryAdjustmentFormSchema = z.object({
  productId: z.coerce.number().int().positive("Selecione um produto"),
  direction: z.enum(["in", "out"], { message: "Selecione a direção do ajuste" }),
  quantity: z
    .string()
    .trim()
    .min(1, "Informe a quantidade")
    .transform((value, ctx) => {
      const parsed = Number(value);
      if (!Number.isInteger(parsed) || parsed <= 0) {
        ctx.addIssue({
          code: "custom",
          message: "A quantidade deve ser um número inteiro maior que zero",
        });
        return z.NEVER;
      }
      return parsed;
    }),
  reason: z.string().trim().min(1, "Informe o motivo do ajuste"),
});

export type InventoryAdjustmentFormValues = z.infer<typeof inventoryAdjustmentFormSchema>;
