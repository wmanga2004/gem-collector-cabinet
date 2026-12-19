import * as Dialog from "@radix-ui/react-dialog";
import { useServerFn } from "@tanstack/react-start";
import { Check, Mail, MessageCircle, X } from "lucide-react";
import { useState, type FormEvent, type HTMLInputAutoCompleteAttribute } from "react";
import {
  CONTACT_EMAIL,
  CONTACT_PHONE,
  CONTACT_PHONE_TEL,
  formatPrice,
  type Product,
} from "../../lib/gem-catalog";
import { formatInquirySms, inquiryFieldErrors, inquirySchema, type InquiryField } from "../../lib/inquiry";
import { sendInquiry } from "../../lib/inquiry.functions";

type Status =
  | { kind: "editing" }
  | { kind: "sending" }
  | { kind: "sent" }
  | { kind: "handoff"; text: string };

function Field({
  name,
  label,
  error,
  autoComplete,
  type = "text",
  defaultValue,
  wide = false,
}: {
  name: InquiryField;
  label: string;
  error: string | undefined;
  autoComplete: HTMLInputAutoCompleteAttribute;
  type?: "text" | "tel";
  defaultValue?: string;
  wide?: boolean;
}) {
  const id = `inquiry-${name}`;
  return (
    <div className={wide ? "inquiry-field wide" : "inquiry-field"}>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        defaultValue={defaultValue}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      {error && (
        <small id={`${id}-error`} className="inquiry-error">
          {error}
        </small>
      )}
    </div>
  );
}

const testPhone = import.meta.env.VITE_INQUIRY_TEST_PHONE;
const handoffPhone = testPhone || CONTACT_PHONE_TEL;
const handoffPhoneLabel = testPhone || CONTACT_PHONE;

function textLink(body: string): string {
  return `sms:${handoffPhone}?&body=${encodeURIComponent(body)}`;
}

function emailLink(product: Product, body: string): string {
  const subject = `Inquiry: ${product.name}`;
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/** Purchase interest without payment: the visitor's details are emailed and/or texted to the owner. */
export function InquirySheet({ product, onClose }: { product: Product; onClose: () => void }) {
  const send = useServerFn(sendInquiry);
  const [status, setStatus] = useState<Status>({ kind: "editing" });
  const [errors, setErrors] = useState<Partial<Record<InquiryField, string>>>({});

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const parsed = inquirySchema.safeParse({
      ...Object.fromEntries(new FormData(form)),
      productId: product.id,
    });
    if (!parsed.success) {
      const next = inquiryFieldErrors(parsed.error);
      setErrors(next);
      const first = Object.keys(next)[0];
      if (first) form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setErrors({});
    setStatus({ kind: "sending" });
    const handoff: Status = { kind: "handoff", text: formatInquirySms(product, parsed.data) };
    try {
      const result = await send({ data: parsed.data });
      setStatus(result.delivered ? { kind: "sent" } : handoff);
    } catch {
      setStatus(handoff);
    }
  };

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="inquiry-overlay" />
        <Dialog.Content
          className="inquiry-sheet"
          onEscapeKeyDown={(event) => event.stopPropagation()}
          onInteractOutside={(event) => event.preventDefault()}
        >
          <Dialog.Close className="inquiry-close" aria-label="Close inquiry">
            <X size={18} />
          </Dialog.Close>

          <div className="inquiry-piece">
            <img src={product.image} alt="" width={72} height={72} />
            <div>
              <small>Inquire about</small>
              <Dialog.Title>{product.name}</Dialog.Title>
              <p>Listed at {formatPrice(product.price)}</p>
            </div>
          </div>

          {status.kind === "sent" ? (
            <div className="inquiry-done" role="status">
              <span className="inquiry-done-icon">
                <Check size={20} />
              </span>
              <h3>Thank you — your inquiry is in.</h3>
              <p>
                Holly Gems will reach out at the number you gave to talk through price, colors and
                shipping. Nothing has been charged.
              </p>
              <Dialog.Close className="pill-link solid">Back to the piece</Dialog.Close>
            </div>
          ) : status.kind === "handoff" ? (
            <div className="inquiry-done" role="status">
              <span className="inquiry-done-icon">
                <MessageCircle size={20} />
              </span>
              <h3>One last step — send it to Holly Gems.</h3>
              <p>
                Tap below and your inquiry opens as a text to {handoffPhoneLabel}, already filled in.
                Just press send. Nothing has been charged.
              </p>
              <pre className="inquiry-preview">{status.text}</pre>
              <a className="pill-link solid" href={textLink(status.text)}>
                <MessageCircle size={15} /> Text it to {handoffPhoneLabel}
              </a>
              {!testPhone && (
                <a className="pill-link" href={emailLink(product, status.text)}>
                  <Mail size={15} /> On a computer? Email it instead
                </a>
              )}
            </div>
          ) : (
            <form className="inquiry-form" noValidate onSubmit={onSubmit}>
              <Dialog.Description className="inquiry-lede">
                No payment here. Leave your details and the maker will text you to agree on a price
                and arrange shipping.
              </Dialog.Description>

              <fieldset disabled={status.kind === "sending"}>
                <legend>You</legend>
                <Field name="name" label="Full name" autoComplete="name" error={errors.name} wide />
                <Field
                  name="phone"
                  label="Phone number"
                  type="tel"
                  autoComplete="tel"
                  error={errors.phone}
                  wide
                />
              </fieldset>

              <fieldset disabled={status.kind === "sending"}>
                <legend>Ship to</legend>
                <Field
                  name="street"
                  label="Street address"
                  autoComplete="street-address"
                  error={errors.street}
                  wide
                />
                <Field name="city" label="City" autoComplete="address-level2" error={errors.city} />
                <Field
                  name="region"
                  label="State / region"
                  autoComplete="address-level1"
                  error={errors.region}
                />
                <Field
                  name="postalCode"
                  label="Postal code"
                  autoComplete="postal-code"
                  error={errors.postalCode}
                />
                <Field
                  name="country"
                  label="Country"
                  autoComplete="country-name"
                  defaultValue="United States"
                  error={errors.country}
                />
              </fieldset>

              <fieldset disabled={status.kind === "sending"}>
                <div className="inquiry-field wide">
                  <label htmlFor="inquiry-message">
                    Message <span>(optional)</span>
                  </label>
                  <textarea
                    id="inquiry-message"
                    name="message"
                    rows={3}
                    maxLength={500}
                    placeholder="Colors, chain or leather, sizing, a gift date…"
                    aria-invalid={errors.message ? true : undefined}
                  />
                  {errors.message && <small className="inquiry-error">{errors.message}</small>}
                </div>
              </fieldset>

              <div className="inquiry-trap" aria-hidden="true">
                <label htmlFor="inquiry-website">Website</label>
                <input id="inquiry-website" name="website" tabIndex={-1} autoComplete="off" />
              </div>

              <button type="submit" className="pill-link solid" disabled={status.kind === "sending"}>
                {status.kind === "sending" ? "Sending…" : "Send inquiry"}
              </button>
            </form>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
