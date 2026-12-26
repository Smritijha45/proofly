import { z } from "zod";
import { RESERVED_USERNAMES } from "./utils";

const optionalHttpUrl = z
  .string()
  .trim()
  .optional()
  .or(z.literal(""))
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "Must be a valid http:// or https:// URL" }
  );

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "Username must be at least 3 characters")
  .max(30, "Username must be 30 characters or fewer")
  .regex(
    /^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$/,
    "Use lowercase letters, numbers, and single hyphens only"
  )
  .refine((value) => !RESERVED_USERNAMES.has(value), {
    message: "This username is reserved",
  });

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const signupSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Enter your full name")
    .max(80, "Name is too long"),
  email: z.string().trim().email("Enter a valid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password is too long"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
});

export const resetPasswordSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const profileSchema = z.object({
  username: usernameSchema,
  full_name: z.string().trim().min(2, "Full name is required").max(80),
  headline: z.string().trim().max(120, "Keep headline under 120 characters").default(""),
  bio: z.string().trim().max(1000, "Bio must be under 1000 characters").default(""),
  website: optionalHttpUrl,
  location: z.string().trim().max(80).optional().or(z.literal("")),
  contact_email: z
    .string()
    .trim()
    .email("Enter a valid contact email")
    .optional()
    .or(z.literal("")),
  avatar_url: optionalHttpUrl,
  featured_skills: z.array(z.string().trim().min(1).max(40)).max(24).default([]),
  template: z.enum(["minimal", "editorial", "showcase"]).default("minimal"),
  hide_branding: z.boolean().default(false),
  social_links: z
    .object({
      github: optionalHttpUrl,
      linkedin: optionalHttpUrl,
      x: optionalHttpUrl,
      dribbble: optionalHttpUrl,
      youtube: optionalHttpUrl,
      calendar: optionalHttpUrl,
    })
    .default({}),
});

export const projectSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Project title must be at least 2 characters")
    .max(140, "Title must be 140 characters or fewer"),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2, "Slug is required")
    .max(90)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug may only contain lowercase letters, numbers, and hyphens"),
  description: z
    .string()
    .trim()
    .min(10, "Write a short summary (at least 10 characters)")
    .max(360, "Keep summary under 360 characters"),
  problem: z.string().trim().max(5000).default(""),
  solution: z.string().trim().max(5000).default(""),
  implementation_details: z.string().trim().max(8000).default(""),
  outcomes: z.array(z.string().trim().min(1).max(240)).max(12).default([]),
  tech_stack: z.array(z.string().trim().min(1).max(40)).max(24).default([]),
  cover_image: optionalHttpUrl,
  screenshots: z.array(z.string().trim().url()).max(12).default([]),
  live_url: optionalHttpUrl,
  github_url: optionalHttpUrl,
  category: z.string().trim().min(2).max(60).default("Web Application"),
  status: z.enum(["draft", "published"]).default("draft"),
  is_featured: z.boolean().default(false),
});

export const testimonialRequestSchema = z.object({
  project_id: z.string().uuid("Select a valid project"),
  client_name: z.string().trim().min(2, "Enter the client's name").max(120),
  client_email: z
    .string()
    .trim()
    .email("Enter a valid email")
    .optional()
    .or(z.literal("")),
  expires_in_days: z.number().int().min(1).max(90).default(14),
});

export const clientTestimonialSubmissionSchema = z.object({
  client_name: z.string().trim().min(2, "Please enter your name").max(120),
  client_role: z.string().trim().min(2, "Please enter your role").max(100),
  company: z.string().trim().max(100).optional().or(z.literal("")),
  client_email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .optional()
    .or(z.literal("")),
  feedback: z
    .string()
    .trim()
    .min(20, "Please share at least 20 characters of specific feedback")
    .max(2500, "Feedback must be 2,500 characters or fewer"),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type ProjectInput = z.infer<typeof projectSchema>;
export type TestimonialRequestInput = z.infer<typeof testimonialRequestSchema>;
export type ClientTestimonialSubmissionInput = z.infer<
  typeof clientTestimonialSubmissionSchema
>;
