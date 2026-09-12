import { z } from "zod";

export const loginSchema = z.object({
  password: z.string().min(1, "Informe a senha."),
  username: z.string().trim().min(1, "Informe o usuário."),
});

export type LoginInput = z.infer<typeof loginSchema>;
