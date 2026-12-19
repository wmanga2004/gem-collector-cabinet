import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { SiteChrome } from "../components/site-chrome";
import { supabase } from "@/integrations/supabase/client";
import { credentialsSchema } from "../lib/owner-auth";

type Mode = "signin" | "signup" | "forgot";

export const Route = createFileRoute("/auth")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getSession();
    if (data.session) throw redirect({ to: "/inquiries" });
  },
  head: () => ({
    meta: [{ title: "Owner sign in — Holly Gems" }, { name: "robots", content: "noindex" }],
  }),
  component: AuthPage,
});

const titles: Record<Mode, string> = {
  signin: "Owner sign in",
  signup: "Create the owner account",
  forgot: "Reset your password",
};
const actions: Record<Mode, string> = {
  signin: "Sign in",
  signup: "Create account",
  forgot: "Email me a reset link",
};

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("signin");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const change = (next: Mode) => {
    setMode(next);
    setError("");
    setNotice("");
  };

  const submit = async (form: FormData) => {
    const parsed = credentialsSchema.safeParse({
      email: form.get("email"),
      // The reset form has no password field; a filler keeps one schema for all three forms.
      password: mode === "forgot" ? "not-collected" : form.get("password"),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check your details and try again.");
      return;
    }
    const { email, password } = parsed.data;
    if (mode === "signin") {
      const result = await supabase.auth.signInWithPassword({ email, password });
      if (result.error) setError("That email and password don't match an account.");
      else await navigate({ to: "/inquiries", replace: true });
    } else if (mode === "signup") {
      const result = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/auth` },
      });
      if (result.error) setError(result.error.message);
      else if (result.data.session) await navigate({ to: "/inquiries", replace: true });
      else setNotice("Check your email and open the confirmation link to finish creating the account.");
    } else {
      const result = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (result.error) setError(result.error.message);
      else setNotice("If that email has an account, a reset link is on its way.");
    }
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);
    try {
      await submit(new FormData(event.currentTarget));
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
          <h1>{titles[mode]}</h1>
          <p>This page is for the shop owner. Shoppers don't need an account to send an inquiry.</p>

          <form className="owner-form" noValidate onSubmit={(event) => void onSubmit(event)}>
            <div className="owner-field">
              <label htmlFor="owner-email">Email</label>
              <input id="owner-email" name="email" type="email" autoComplete="email" required />
            </div>
            {mode !== "forgot" && (
              <div className="owner-field">
                <label htmlFor="owner-password">Password</label>
                <input
                  id="owner-password"
                  name="password"
                  type="password"
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  required
                />
              </div>
            )}
            {error && (
              <p className="owner-error" role="alert">
                {error}
              </p>
            )}
            {notice && (
              <p className="owner-note" role="status">
                {notice}
              </p>
            )}
            <button type="submit" className="pill-link solid" disabled={busy}>
              {busy ? "One moment…" : actions[mode]}
            </button>
          </form>

          <div className="owner-links">
            {mode !== "signin" && (
              <button type="button" className="owner-text-button" onClick={() => change("signin")}>
                Back to sign in
              </button>
            )}
            {mode === "signin" && (
              <>
                <button type="button" className="owner-text-button" onClick={() => change("forgot")}>
                  Forgot password?
                </button>
                <button type="button" className="owner-text-button" onClick={() => change("signup")}>
                  First time? Create the owner account
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </SiteChrome>
  );
}
