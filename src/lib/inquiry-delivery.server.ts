import { CONTACT_EMAIL, CONTACT_PHONE_TEL } from "./gem-catalog";

export type InquiryChannel = "email" | "sms";

export interface InquiryDelivery {
  delivered: boolean;
  channels: InquiryChannel[];
}

export class InquiryDeliveryError extends Error {}

export interface InquiryMessage {
  subject: string;
  body: string;
}

export interface InquiryDeliveryEnv {
  RESEND_API_KEY?: string;
  /** Where inquiries are emailed; defaults to the shop's published address. */
  INQUIRY_EMAIL_TO?: string;
  /** Must be an address on a domain verified in Resend; the default only reaches the account owner. */
  INQUIRY_EMAIL_FROM?: string;
  TWILIO_ACCOUNT_SID?: string;
  TWILIO_AUTH_TOKEN?: string;
  TWILIO_FROM_NUMBER?: string;
  TWILIO_MESSAGING_SERVICE_SID?: string;
  /** Where inquiries are texted; defaults to the shop's published number. */
  OWNER_SMS_NUMBER?: string;
}

async function sendEmail(message: InquiryMessage, env: InquiryDeliveryEnv, key: string): Promise<void> {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({
      from: env.INQUIRY_EMAIL_FROM || "Holly Gems <onboarding@resend.dev>",
      to: [env.INQUIRY_EMAIL_TO || CONTACT_EMAIL],
      subject: message.subject,
      text: message.body,
    }),
  });
  if (!response.ok) throw new Error(`Resend ${response.status}: ${await response.text()}`);
}

async function sendSms(
  message: InquiryMessage,
  env: InquiryDeliveryEnv,
  sid: string,
  token: string,
): Promise<void> {
  const form = new URLSearchParams({ To: env.OWNER_SMS_NUMBER || CONTACT_PHONE_TEL, Body: message.body });
  if (env.TWILIO_MESSAGING_SERVICE_SID) form.set("MessagingServiceSid", env.TWILIO_MESSAGING_SERVICE_SID);
  else if (env.TWILIO_FROM_NUMBER) form.set("From", env.TWILIO_FROM_NUMBER);

  const response = await fetch(
    `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(sid)}/Messages.json`,
    {
      method: "POST",
      headers: {
        authorization: `Basic ${btoa(`${sid}:${token}`)}`,
        "content-type": "application/x-www-form-urlencoded",
      },
      body: form,
    },
  );
  if (!response.ok) throw new Error(`Twilio ${response.status}: ${await response.text()}`);
}

/**
 * Emails the owner through Resend and texts them through Twilio, using whichever is configured.
 * With neither configured the inquiry is written to the server log, so no lead is lost during setup.
 * It counts as delivered when at least one channel succeeds.
 */
export async function deliverInquiry(
  message: InquiryMessage,
  payload: Record<string, unknown>,
  env: InquiryDeliveryEnv = process.env,
): Promise<InquiryDelivery> {
  const attempts: { channel: InquiryChannel; send: () => Promise<void> }[] = [];
  const key = env.RESEND_API_KEY;
  if (key) attempts.push({ channel: "email", send: () => sendEmail(message, env, key) });
  const sid = env.TWILIO_ACCOUNT_SID;
  const token = env.TWILIO_AUTH_TOKEN;
  if (sid && token && (env.TWILIO_FROM_NUMBER || env.TWILIO_MESSAGING_SERVICE_SID)) {
    attempts.push({ channel: "sms", send: () => sendSms(message, env, sid, token) });
  }

  if (attempts.length === 0) {
    console.warn(
      "[inquiry] Neither email nor SMS is configured, so nothing was sent. Set RESEND_API_KEY, or TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN and TWILIO_FROM_NUMBER. Inquiry:",
      JSON.stringify(payload),
    );
    return { delivered: false, channels: [] };
  }

  const sent = await Promise.all(
    attempts.map(async ({ channel, send }) => {
      try {
        await send();
        return channel;
      } catch (error) {
        console.error(`[inquiry] ${channel} delivery failed`, String(error), JSON.stringify(payload));
        return null;
      }
    }),
  );
  const channels = sent.filter((channel): channel is InquiryChannel => channel !== null);
  if (channels.length === 0) throw new InquiryDeliveryError("We couldn't send your inquiry right now.");
  return { delivered: true, channels };
}
