import { z } from "zod";

export const createUserFormSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome"),
  email: z.string().trim().min(1, "Informe o e-mail").email("E-mail inválido"),
  password: z.string().min(8, "A senha deve ter pelo menos 8 caracteres"),
  roleId: z.coerce.number().int().positive("Selecione um papel"),
});

export const updateUserFormSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome"),
  email: z.string().trim().min(1, "Informe o e-mail").email("E-mail inválido"),
  roleId: z.coerce.number().int().positive("Selecione um papel"),
  password: z
    .string()
    .trim()
    .transform((value, ctx) => {
      if (!value) return undefined;
      if (value.length < 8) {
        ctx.addIssue({ code: "custom", message: "A senha deve ter pelo menos 8 caracteres" });
        return z.NEVER;
      }
      return value;
    })
    .optional(),
});

export type CreateUserFormValues = z.infer<typeof createUserFormSchema>;
export type UpdateUserFormValues = z.infer<typeof updateUserFormSchema>;
