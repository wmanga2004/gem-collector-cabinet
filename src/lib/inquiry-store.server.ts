import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { Product } from "./gem-catalog";
import type { Inquiry } from "./inquiry";

export type InquiryInsert = Database["public"]["Tables"]["inquiries"]["Insert"];

export interface InquiryStoreEnv {
  SUPABASE_URL?: string;
  SUPABASE_PUBLISHABLE_KEY?: string;
}

/** The stored row. Piece name and price come from the catalog; status is left to the database default. */
export function inquiryRow(product: Product, inquiry: Inquiry): InquiryInsert {
  return {
    product_id: product.id,
    piece_name: product.name,
    price: product.price,
    name: inquiry.name,
    phone: inquiry.phone,
    street: inquiry.street,
    city: inquiry.city,
    region: inquiry.region,
    postal_code: inquiry.postalCode,
    country: inquiry.country,
    message: inquiry.message,
  };
}

/**
 * Stores the inquiry as an anonymous visitor: row-level security lets anyone insert and only
 * the admin read, so nothing is selected back. Returns false instead of throwing, so a storage
 * problem never blocks the owner's email or text.
 */
export async function saveInquiry(row: InquiryInsert, env: InquiryStoreEnv = process.env): Promise<boolean> {
  const url = env["SUPABASE_URL"];
  const key = env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) {
    console.error("[inquiry] Database is not configured, so the inquiry was not stored.");
    return false;
  }
  const client = createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    // Opaque sb_ keys are not JWTs: send only apikey, not the default Authorization bearer.
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
  const { error } = await client.from("inquiries").insert(row);
  if (error) {
    console.error("[inquiry] Could not store the inquiry", error.message);
    return false;
  }
  return true;
}
