import { z } from "zod";

export const profileNameSchema = z.string().trim().min(1, "Informe o nome").max(120, "Nome muito longo");
