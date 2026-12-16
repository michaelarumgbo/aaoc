import z, { pipe } from "zod";

export const loginSchema = z.object({
  email: z
    .string("Email is required")
    .trim()
    .email("Invalid email address")
    .max(255, "Email must be less than 255 characters."),
  password: z
    .string("Password is required")
    .trim()
    .min(6, "Password must be at least 6 char long."),
});

export const consultationIdSchema = z.object({
  consultationId: z.string().trim().pipe(z.uuid()),
});
