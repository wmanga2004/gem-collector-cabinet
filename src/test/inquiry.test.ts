import { afterEach, describe, expect, it, vi } from "vitest";
import { getProduct } from "../lib/gem-catalog";
import { formatInquirySms, inquiryFieldErrors, inquirySchema } from "../lib/inquiry";
import { deliverInquiry, InquiryDeliveryError } from "../lib/inquiry-delivery.server";
import { inquiryRow, saveInquiry } from "../lib/inquiry-store.server";

const message = { subject: "Inquiry: Heart Pendant", body: "hello" };
const twilio = { TWILIO_ACCOUNT_SID: "AC1", TWILIO_AUTH_TOKEN: "tok", TWILIO_FROM_NUMBER: "+15550001111" };

const valid = {
  productId: "watch-band",
  name: "Ada Lovelace",
  phone: "(412) 555-0199",
  street: "12 Main St",
  city: "Emlenton",
  region: "PA",
  postalCode: "16373",
  country: "United States",
};

function product() {
  const found = getProduct("watch-band");
  if (!found) throw new Error("watch-band missing from catalog");
  return found;
}

describe("inquiry form rules", () => {
  it("accepts a complete inquiry and defaults the optional message", () => {
    const parsed = inquirySchema.parse(valid);
    expect(parsed.message).toBe("");
    expect(parsed.website).toBe("");
  });

  it("reports each missing address field by name", () => {
    const result = inquirySchema.safeParse({ ...valid, city: " ", postalCode: "" });
    expect(result.success).toBe(false);
    if (result.success) return;
    expect(inquiryFieldErrors(result.error)).toEqual({
      city: "City is required",
      postalCode: "Postal code is required",
    });
  });

  it("rejects phone numbers that cannot be dialed", () => {
    expect(inquirySchema.safeParse({ ...valid, phone: "call me" }).success).toBe(false);
    expect(inquirySchema.safeParse({ ...valid, phone: "+1 412 555 0199" }).success).toBe(true);
  });
});

describe("owner text message", () => {
  it("names the piece, its catalog price, the buyer and the shipping address", () => {
    const sms = formatInquirySms(product(), inquirySchema.parse({ ...valid, message: "Black leather please" }));
    expect(sms).toBe(
      [
        "Holly Gems inquiry",
        "Piece: Smartwatch Band ($50)",
        "From: Ada Lovelace",
        "Phone: (412) 555-0199",
        "Ship to: 12 Main St, Emlenton, PA 16373, United States",
        "Message: Black leather please",
      ].join("\n"),
    );
  });

  it("leaves out the message line when there is none", () => {
    expect(formatInquirySms(product(), inquirySchema.parse(valid))).not.toContain("Message:");
  });
});

describe("inquiry delivery", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("logs the inquiry when nothing is configured", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    await expect(deliverInquiry(message, { name: "Ada" }, {})).resolves.toEqual({
      delivered: false,
      channels: [],
    });
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("nothing was sent"), '{"name":"Ada"}');
  });

  it("emails the owner through Resend when configured", async () => {
    const fetchSpy = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchSpy);
    const result = await deliverInquiry(message, {}, { RESEND_API_KEY: "re_1" });
    expect(result).toEqual({ delivered: true, channels: ["email"] });
    const [url, init] = fetchSpy.mock.calls[0] ?? [];
    expect(url).toBe("https://api.resend.com/emails");
    expect(init.headers.authorization).toBe("Bearer re_1");
    expect(JSON.parse(init.body)).toEqual({
      from: "Holly Gems <onboarding@resend.dev>",
      to: ["candkhollygems@gmail.com"],
      subject: "Inquiry: Heart Pendant",
      text: "hello",
    });
  });

  it("texts the owner through Twilio when configured", async () => {
    const fetchSpy = vi.fn().mockResolvedValue(new Response("{}", { status: 201 }));
    vi.stubGlobal("fetch", fetchSpy);
    const result = await deliverInquiry(message, {}, twilio);
    expect(result).toEqual({ delivered: true, channels: ["sms"] });
    const [url, init] = fetchSpy.mock.calls[0] ?? [];
    expect(url).toBe("https://api.twilio.com/2010-04-01/Accounts/AC1/Messages.json");
    expect(init.headers.authorization).toBe(`Basic ${btoa("AC1:tok")}`);
    expect(Object.fromEntries(init.body)).toEqual({ To: "+14122875458", Body: "hello", From: "+15550001111" });
  });

  it("counts as delivered when the email goes out but the text is rejected", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal(
      "fetch",
      vi.fn((url: string) =>
        Promise.resolve(new Response("{}", { status: url.includes("resend") ? 200 : 400 })),
      ),
    );
    const result = await deliverInquiry(message, {}, { RESEND_API_KEY: "re_1", ...twilio });
    expect(result).toEqual({ delivered: true, channels: ["email"] });
    expect(error).toHaveBeenCalledWith("[inquiry] sms delivery failed", expect.any(String), "{}");
  });

  it("raises a delivery error when every channel fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("bad", { status: 400 })));
    await expect(deliverInquiry(message, {}, { RESEND_API_KEY: "re_1", ...twilio })).rejects.toBeInstanceOf(
      InquiryDeliveryError,
    );
  });
});

describe("stored inquiry", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("takes the piece and price from the catalog and leaves the status to default to new", () => {
    const row = inquiryRow(product(), inquirySchema.parse({ ...valid, message: "Black leather please" }));
    expect(row).toEqual({
      product_id: "watch-band",
      piece_name: "Smartwatch Band",
      price: 50,
      name: "Ada Lovelace",
      phone: "(412) 555-0199",
      street: "12 Main St",
      city: "Emlenton",
      region: "PA",
      postal_code: "16373",
      country: "United States",
      message: "Black leather please",
    });
    expect(row).not.toHaveProperty("status");
  });

  it("inserts as an anonymous visitor without reading the row back", async () => {
    const fetchSpy = vi.fn().mockResolvedValue(new Response(null, { status: 201 }));
    vi.stubGlobal("fetch", fetchSpy);
    const row = inquiryRow(product(), inquirySchema.parse(valid));
    const saved = await saveInquiry(row, {
      SUPABASE_URL: "https://db.example.test",
      SUPABASE_PUBLISHABLE_KEY: "sb_publishable_x",
    });
    expect(saved).toBe(true);
    const [url, init] = fetchSpy.mock.calls[0] ?? [];
    expect(String(url)).toBe("https://db.example.test/rest/v1/inquiries");
    expect(init.method).toBe("POST");
    expect(init.headers.get("apikey")).toBe("sb_publishable_x");
    expect(init.headers.get("Authorization")).toBeNull();
    expect(JSON.parse(init.body)).toEqual(row);
  });

  it("reports failure instead of throwing when the database rejects the row", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ message: "new row violates row-level security policy" }), { status: 403 }),
      ),
    );
    const row = inquiryRow(product(), inquirySchema.parse(valid));
    await expect(
      saveInquiry(row, { SUPABASE_URL: "https://db.example.test", SUPABASE_PUBLISHABLE_KEY: "sb_publishable_x" }),
    ).resolves.toBe(false);
  });
});
