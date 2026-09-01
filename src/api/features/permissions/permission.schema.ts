import { z } from "zod";

export const roleNameSchema = z.string().trim().min(1, "Informe o nome do papel").max(80, "Nome muito longo");
