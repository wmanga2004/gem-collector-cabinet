import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { SiteChrome } from "../components/site-chrome";
import { supabase } from "@/integrations/supabase/client";
import { credentialsSchema } from "../lib/owner-auth";

export const Route = createFileRoute("/reset-password")({
  ssr: false,
  // The emailed link signs the owner in for recovery; without that session there is nothing to reset.
  loader: async () => {
    const { data } = await supabase.auth.getSession();
    return { ready: data.session !== null };
  },
  head: () => ({
    meta: [{ title: "Choose a new password — Holly Gems" }, { name: "robots", content: "noindex" }],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const { ready } = Route.useLoaderData();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = credentialsSchema.shape.password.safeParse(new FormData(event.currentTarget).get("password"));
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Choose a longer password.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      const result = await supabase.auth.updateUser({ password: parsed.data });
      if (result.error) setError(result.error.message);
      else await navigate({ to: "/inquiries", replace: true });
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <SiteChrome>
      <div className="page narrow">
        <div className="owner-card">
          <h1>Choose a new password</h1>
          {ready ? (
            <form className="owner-form" noValidate onSubmit={(event) => void onSubmit(event)}>
              <div className="owner-field">
                <label htmlFor="new-password">New password</label>
                <input id="new-password" name="password" type="password" autoComplete="new-password" required />
              </div>
              {error && (
                <p className="owner-error" role="alert">
                  {error}
                </p>
              )}
              <button type="submit" className="pill-link solid" disabled={busy}>
                {busy ? "Saving…" : "Save new password"}
              </button>
            </form>
          ) : (
            <>
              <p>Open the reset link from your email to choose a new password. Links expire after a while.</p>
              <Link className="pill-link" to="/auth">
                Back to sign in
              </Link>
            </>
          )}
        </div>
      </div>
    </SiteChrome>
  );
}
