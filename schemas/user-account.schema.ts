import { z } from "zod";

export const passwordSchema = z
  .string()
  .min(12, "A nova senha deve ter pelo menos 12 caracteres.");

export const passwordConfirmationSchema = z
  .object({
    password: passwordSchema,
    passwordConfirmation: z.string(),
  })
  .refine((value) => value.password === value.passwordConfirmation, {
    message: "As senhas não coincidem.",
    path: ["passwordConfirmation"],
  });

export const passwordChangeSchema = passwordConfirmationSchema.extend({
  currentPassword: z.string().min(1, "Informe sua senha atual."),
});

export const passwordRecoverySchema = z.object({
  email: z.string().trim().email("Informe um e-mail válido."),
});

export const emailChangeSchema = z.object({
  email: z.string().trim().email("Informe um e-mail válido."),
});

export const inviteUserSchema = z.object({
  displayName: z.string().trim().max(120, "Use até 120 caracteres.").optional(),
  email: z.string().trim().email("Informe um e-mail válido."),
});

export type InviteUserInput = z.infer<typeof inviteUserSchema>;
