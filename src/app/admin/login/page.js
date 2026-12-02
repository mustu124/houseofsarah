"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { adminClient, isSupabaseConfigured } from "@/lib/supabase";
import { Centered } from "@/components/admin/AdminShell";

// Sign-in only. There is no sign-up page: admin accounts are created in the
// Supabase dashboard (see the bottom of supabase/schema.sql).
export default function AdminLoginPage() {
  const sb = adminClient();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Already signed in? Go straight to the dashboard.
  useEffect(() => {
    sb?.auth.getSession().then(({ data }) => data.session && router.replace("/admin"));
  }, [sb, router]);

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    // Generic message: never reveal whether the email exists.
    if (error) return setError("Incorrect email or password.");
    router.replace("/admin");
  }

  if (!isSupabaseConfigured()) {
    return (
      <Centered>
        <h1>Admin not configured</h1>
        <p>Supabase environment variables are not set.</p>
      </Centered>
    );
  }

  return (
    <Centered>
      <img src="/brand/logo.webp" alt="House of Sarah" width="700" height="395" className="a-card__logo" />
      <h1 className="sr-only">Admin sign in</h1>
      <form onSubmit={onSubmit} noValidate={false}>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" autoFocus />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
        </div>
        {error && (
          <p className="a-error" role="alert">
            {error}
          </p>
        )}
        <button className="btn btn--block" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </Centered>
  );
}
