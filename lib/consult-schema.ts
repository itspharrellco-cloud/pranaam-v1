import { z } from "zod";
import { roleOptions, serviceOptions } from "@/content/site";

/**
 * One schema for the consult form, used on the client and in the route handler.
 * Messages are plain words shown next to each field.
 */
const text = (message: string, max = 120) =>
  z.string({ error: message }).trim().min(1, { error: message }).max(max, { error: `Keep this under ${max} characters.` });

export const consultSchema = z.object({
  pickupCity: text("Enter a pickup city."),
  deliveryCity: text("Enter a delivery city."),
  service: z.enum(serviceOptions, { error: "Choose a service, or pick Not sure yet." }),
  readyDate: z
    .string()
    .trim()
    .max(10)
    .refine((v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v), { error: "Enter the date as YYYY-MM-DD." })
    .optional()
    .default(""),
  load: z.string().trim().max(2000, { error: "Keep this under 2,000 characters." }).optional().default(""),
  name: text("Enter your name.", 100),
  company: text("Enter your company name.", 120),
  email: z
    .string({ error: "Enter your work email." })
    .trim()
    .min(1, { error: "Enter your work email." })
    .max(200)
    .pipe(z.email({ error: "Enter an email address like name@company.com." })),
  phone: z
    .string({ error: "Enter a phone number." })
    .trim()
    .min(1, { error: "Enter a phone number." })
    .max(40)
    .refine((v) => (v.match(/\d/g) ?? []).length >= 7, { error: "Enter a phone number with at least 7 digits." }),
  role: z.enum(roleOptions, { error: "Choose Shipper, Freight broker or Other." }),
  consent: z.literal(true, { error: "Tick the box so we can contact you about this request." }),
});

export type ConsultInput = z.input<typeof consultSchema>;
export type ConsultData = z.output<typeof consultSchema>;
export type ConsultField = keyof ConsultInput;

/** Field order, used to move focus to the first error. */
export const fieldOrder: ConsultField[] = [
  "pickupCity",
  "deliveryCity",
  "service",
  "readyDate",
  "load",
  "name",
  "company",
  "email",
  "phone",
  "role",
  "consent",
];

/** Tracking context sent with each lead (no personal data). */
export const leadMetaSchema = z
  .object({
    landingPage: z.string().max(500).optional().default(""),
    referrer: z.string().max(500).optional().default(""),
    pageUrl: z.string().max(500).optional().default(""),
    utm: z.record(z.string().max(40), z.string().max(200)).optional().default({}),
    submittedAt: z.string().max(40).optional().default(""),
  })
  .optional()
  .default({ landingPage: "", referrer: "", pageUrl: "", utm: {}, submittedAt: "" });

export type LeadMeta = z.output<typeof leadMetaSchema>;

export function flattenErrors(error: z.ZodError): Partial<Record<ConsultField, string>> {
  const out: Partial<Record<ConsultField, string>> = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as ConsultField | undefined;
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}
