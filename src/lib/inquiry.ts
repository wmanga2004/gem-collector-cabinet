import { z } from "zod";
import { formatPrice, type Product } from "./gem-catalog";

const text = (label: string, max: number) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .max(max, `${label} is too long`);

/** Fields a visitor fills in to ask about a piece. Shared by the form and the server. */
export const inquirySchema = z.object({
  productId: z.string().trim().min(1).max(64),
  name: text("Full name", 80),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d\s().-]{7,20}$/, "Enter a phone number we can text or call")
    .refine((value) => value.replace(/\D/g, "").length >= 7, "Enter a full phone number"),
  street: text("Street address", 120),
  city: text("City", 60),
  region: text("State / region", 60),
  postalCode: text("Postal code", 16),
  country: text("Country", 60),
  message: z.string().trim().max(500, "Keep the message under 500 characters").optional().default(""),
  /** Honeypot: hidden from people, so anything typed here came from a bot. */
  website: z.string().max(200).optional().default(""),
});

export type InquiryInput = z.input<typeof inquirySchema>;
export type Inquiry = z.output<typeof inquirySchema>;
export const inquiryFields = [
  "name",
  "phone",
  "street",
  "city",
  "region",
  "postalCode",
  "country",
  "message",
] as const;
export type InquiryField = (typeof inquiryFields)[number];

function isInquiryField(value: unknown): value is InquiryField {
  return inquiryFields.some((field) => field === value);
}

/** The text the owner receives. Price comes from the catalog, never from the visitor. */
export function formatInquirySms(product: Product, inquiry: Inquiry): string {
  const lines = [
    "Holly Gems inquiry",
    `Piece: ${product.name} (${formatPrice(product.price)})`,
    `From: ${inquiry.name}`,
    `Phone: ${inquiry.phone}`,
    `Ship to: ${inquiry.street}, ${inquiry.city}, ${inquiry.region} ${inquiry.postalCode}, ${inquiry.country}`,
  ];
  if (inquiry.message !== "") lines.push(`Message: ${inquiry.message}`);
  return lines.join("\n");
}

/** Groups zod issues by field so the form can show each message under its input. */
export function inquiryFieldErrors(error: z.ZodError): Partial<Record<InquiryField, string>> {
  const errors: Partial<Record<InquiryField, string>> = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (isInquiryField(field) && errors[field] === undefined) errors[field] = issue.message;
  }
  return errors;
}
