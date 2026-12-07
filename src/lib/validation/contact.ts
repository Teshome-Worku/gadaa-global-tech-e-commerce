import { z } from "zod";

export const ContactRequestSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Enter your name.")
    .max(80, "Name must be 80 characters or fewer."),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .max(254, "Email address is too long."),
  phone: z
    .string()
    .trim()
    .min(7, "Enter a phone number with at least 7 digits.")
    .max(30, "Phone number must be 30 characters or fewer.")
    .regex(/^[+\d().\s-]+$/, "Use digits and common phone punctuation only."),
  subject: z
    .string()
    .trim()
    .min(3, "Enter a subject.")
    .max(120, "Subject must be 120 characters or fewer."),
  message: z
    .string()
    .trim()
    .min(10, "Add a little more detail to your message.")
    .max(2000, "Message must be 2,000 characters or fewer."),
});

export type ContactRequest = z.infer<typeof ContactRequestSchema>;
