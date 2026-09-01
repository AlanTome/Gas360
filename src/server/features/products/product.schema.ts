import { z } from "zod";

function parsePositiveNumber(value: string, ctx: z.RefinementCtx, message: string) {
  const parsed = Number(value);
  if (Number.isNaN(parsed) || parsed <= 0) {
    ctx.addIssue({ code: "custom", message });
    return z.NEVER;
  }
  return parsed;
}

export const productFormSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome do produto"),
  sku: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value ? value : undefined)),
  unit: z.string().trim().min(1, "Informe a unidade"),
  salePrice: z
    .string()
    .trim()
    .min(1, "Informe o preço de venda")
    .transform((value, ctx) =>
      parsePositiveNumber(value, ctx, "O preço de venda deve ser maior que zero"),
    ),
  costPrice: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value ? value : undefined))
    .transform((value, ctx) =>
      value === undefined ? undefined : parsePositiveNumber(value, ctx, "O custo deve ser maior que zero"),
    ),
  initialQuantity: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value ? value : undefined))
    .transform((value, ctx) => {
      if (value === undefined) return undefined;
      const parsed = Number(value);
      if (!Number.isInteger(parsed) || parsed < 0) {
        ctx.addIssue({
          code: "custom",
          message: "A quantidade inicial deve ser um número inteiro maior ou igual a zero",
        });
        return z.NEVER;
      }
      return parsed;
    }),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;
