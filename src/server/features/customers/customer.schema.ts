import { z } from "zod";

export const customerFormSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome do cliente"),
  phone: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value ? value : undefined)),
  address: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value ? value : undefined)),
  cpf: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value ? value : undefined)),
});

export type CustomerFormValues = z.infer<typeof customerFormSchema>;
