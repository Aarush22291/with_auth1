import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { SiteLayout } from "@/components/site-layout";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin/login")({
  head: () => ({
    meta: [{ title: "Admin login — Yuvkriti" }],
  }),
  component: AdminLogin,
});

function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setSubmitting(false);
    if (authError) {
      setError("Incorrect email or password.");
      return;
    }
    navigate({ to: "/admin" });
  }

  return (
    <SiteLayout>
      <section className="yk-section" style={{ minHeight: "60vh", display: "flex", alignItems: "center" }}>
        <div className="yk-wrap" style={{ maxWidth: 420, margin: "0 auto" }}>
          <div className="yk-shead" style={{ marginBottom: 24 }}>
            <span className="yk-eyebrow-pill">Staff only</span>
            <h2 style={{ fontSize: 32 }}>Admin login</h2>
          </div>
          <form
            onSubmit={handleSubmit}
            style={{ background: "#fff", border: "3px solid var(--ink)", borderRadius: 22, padding: 32, display: "grid", gap: 18 }}
          >
            <div>
              <label className="yk-label" htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                required
                autoComplete="username"
                className="yk-field"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="yk-label" htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                className="yk-field"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            {error ? <p style={{ color: "var(--coral)", fontWeight: 700, margin: 0 }}>{error}</p> : null}
            <button type="submit" className="yk-btn coral" disabled={submitting} style={{ opacity: submitting ? 0.6 : 1 }}>
              {submitting ? "Signing in…" : "Sign in"}
            </button>
          </form>
        </div>
      </section>
    </SiteLayout>
  );
}
