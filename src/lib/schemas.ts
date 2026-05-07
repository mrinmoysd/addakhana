import { z } from "zod";

export const RegisterSchema = z.object({
  full_name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must be at most 100 characters")
    .trim(),
  mobile: z
    .string()
    .regex(/^\d{10}$/, "Mobile number must be exactly 10 digits"),
  email: z
    .string()
    .email("Enter a valid email address")
    .optional()
    .or(z.literal("")),
  // Honeypot — must be empty; invisible to real users
  website: z.literal("").optional(),
});

export type RegisterInput = z.infer<typeof RegisterSchema>;

export const AdminLoginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export type AdminLoginInput = z.infer<typeof AdminLoginSchema>;

export const CustomerUpdateSchema = z.object({
  full_name: z
    .string()
    .min(2)
    .max(100)
    .trim()
    .optional(),
  email: z
    .string()
    .email()
    .optional()
    .or(z.literal("")),
  coupon_status: z.enum(["active", "used", "expired"]).optional(),
});

export type CustomerUpdateInput = z.infer<typeof CustomerUpdateSchema>;

export const CampaignResetSchema = z.object({
  target_count: z.number().int().min(1).max(10000),
  target_avg_pct: z.number().int().min(1).max(20),
  confirm: z.literal(true),
});

export type CampaignResetInput = z.infer<typeof CampaignResetSchema>;
