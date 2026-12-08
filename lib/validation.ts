import { z } from "zod";

export const slugSchema = z
  .string()
  .min(3, "Slug needs at least 3 characters")
  .max(50, "Slug must be 50 characters or less")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug can only use lowercase letters, numbers and hyphens"
  );

export const serviceSchema = z.object({
  title: z.string().min(1, "Service needs a title").max(80),
  description: z.string().max(300),
});

export const sampleSchema = z.object({
  title: z.string().min(1, "Sample needs a title").max(80),
  imageUrl: z.string().max(500),
  link: z.string().max(500),
});

export const portfolioFormSchema = z.object({
  businessName: z.string().min(1, "Business name is required").max(80),
  slug: slugSchema,
  tagline: z.string().min(1, "Tagline is required").max(160),
  about: z.string().max(1000),
  contactEmail: z.string().email("Enter a valid email address").or(z.literal("")),
  phone: z.string().max(40),
  heroImageUrl: z.string().max(500),
  logoUrl: z.string().max(500),
  templateId: z.string().uuid("Pick a template"),
  services: z.array(serviceSchema).max(12),
  samples: z.array(sampleSchema).max(12),
});

export type PortfolioFormValues = z.infer<typeof portfolioFormSchema>;

export const authSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password needs at least 6 characters"),
});
