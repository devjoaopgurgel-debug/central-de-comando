import { z } from "zod";

export const supabasePublicEnvironmentSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z
    .string()
    .url("NEXT_PUBLIC_SUPABASE_URL deve ser uma URL válida."),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z
    .string()
    .min(1, "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY é obrigatória."),
});

export type SupabasePublicEnvironment = z.infer<
  typeof supabasePublicEnvironmentSchema
>;

export const supabaseServerEnvironmentSchema = z.object({
  SUPABASE_RUBENS_EMAIL: z
    .string()
    .email("SUPABASE_RUBENS_EMAIL deve ser um e-mail válido."),
});

export type SupabaseServerEnvironment = z.infer<
  typeof supabaseServerEnvironmentSchema
>;
