import { z } from "zod";

/** Sign-in details for the owner account. */
export const credentialsSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").max(255, "Email is too long"),
  password: z.string().min(8, "Use at least 8 characters").max(72, "Password is too long"),
});

export const INQUIRY_STATUSES = ["new", "contacted", "done"] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export const STATUS_LABELS: Record<InquiryStatus, string> = {
  new: "New",
  contacted: "Contacted",
  done: "Done",
};
