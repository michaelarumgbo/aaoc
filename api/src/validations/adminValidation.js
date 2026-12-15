import z from "zod";

export const agentIdSchema = z.object({
  agentId: z.string().trim().pipe(z.uuid()),
});

export const agentDetailsSchema = z.object({
  firstname: z
    .string("Firstname is required")
    .trim()
    .min(2, "firstname must be at least 2 char long")
    .max(50, "firstname should be less than 50 char long"),
  lastname: z
    .string("Lastname is required")
    .trim()
    .min(2, "lastname must be at least 2 char long")
    .max(50, "lastname should be less than 50 char long"),
});
