import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { SiteLayout } from "@/components/site-layout";
import { site } from "@/content/site";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Yuvkriti" },
      { name: "description", content: "Get in touch with Yuvkriti — volunteer, partner with us, or just say hi." },
      { property: "og:title", content: "Contact Yuvkriti" },
      { property: "og:description", content: "Volunteer, partner with us, or just say hi." },
    ],
  }),
  component: Contact,
});

function Contact() {
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    const payload = {
      name: String(fd.get("name") ?? "").trim(),
      email: String(fd.get("email") ?? "").trim(),
      topic: String(fd.get("topic") ?? "General"),
      message: String(fd.get("message") ?? "").trim(),
    };
    if (!payload.name || !payload.email || !payload.message) {
      setError("Name, email and message are required.");
      return;
    }
    setSubmitting(true);
    const { error: dbError } = await supabase.from("contact_submissions").insert(payload);
    setSubmitting(false);
    if (dbError) {
      console.error(dbError);
      setError("Couldn't send your message. Please try again.");
      return;
    }
    setSent(true);
  }

  return (
    <SiteLayout>
      <section className="yk-hero">
        <div className="yk-wrap" style={{ position: "relative", zIndex: 1 }}>
          <span className="yk-chalk-sticker">🖍 Say hi · <em>we reply within 48h</em></span>
          <h1 style={{ color: "var(--chalk)", margin: "20px 0 14px", fontSize: "clamp(40px,5.5vw,68px)", lineHeight: 0.95 }}>
            Drop us<br />a line.<br />
            <span style={{ fontFamily: "Caveat, cursive", color: "var(--sun)", display: "block", fontSize: "1.3em", textTransform: "none", marginTop: 4 }}>
              raise your hand 🙋
            </span>
          </h1>
          <p className="yk-lede">Volunteering, partnerships, school visits, press — whatever it is, we'd love to hear from you.</p>
        </div>
      </section>

      <section className="yk-section yk-ruled">
        <div className="yk-wrap" style={{ display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: 48 }}>
          <div>
            <div className="yk-shead" style={{ marginBottom: 28 }}>
              <span className="yk-eyebrow-pill">Reach us</span>
              <h2 style={{ fontSize: 36 }}>Office hours, all hours.</h2>
            </div>
            <div style={{ display: "grid", gap: 22 }}>
              <div>
                <span className="yk-label">Email</span>
                <a href={`mailto:${site.email}`} style={{ fontWeight: 800, fontSize: 18, color: "var(--coral)", textDecoration: "none" }}>{site.email}</a>
              </div>
              <div>
                <span className="yk-label">Instagram</span>
                <a href={site.instagram} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 800, fontSize: 18, color: "var(--ink)", textDecoration: "none" }}>@yuv.kriti</a>
              </div>
              <div>
                <span className="yk-label">Where</span>
                <p style={{ margin: 0, fontWeight: 700 }}>{site.location}<br /><span style={{ opacity: 0.6, fontWeight: 600 }}>Active in Gurugram, Bangalore &amp; Chhattisgarh</span></p>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            style={{ background: "#fff", border: "3px solid var(--ink)", borderRadius: 22, padding: 32 }}
          >
            {sent ? (
              <div style={{ textAlign: "center", padding: "40px 8px" }}>
                <div style={{ fontFamily: "Caveat, cursive", fontWeight: 700, fontSize: 36, color: "var(--coral)" }}>got it! 🎉</div>
                <p style={{ margin: "12px 0 24px", fontWeight: 700 }}>Thanks for writing in. We'll get back to you soon.</p>
                <button type="button" className="yk-btn" onClick={() => setSent(false)}>Send another</button>
              </div>
            ) : (
              <div style={{ display: "grid", gap: 18 }}>
                <div>
                  <label className="yk-label" htmlFor="name">Name</label>
                  <input id="name" name="name" required className="yk-field" placeholder="What should we call you?" />
                </div>
                <div>
                  <label className="yk-label" htmlFor="email">Email</label>
                  <input id="email" name="email" type="email" required className="yk-field" placeholder="you@somewhere.com" />
                </div>
                <div>
                  <label className="yk-label" htmlFor="topic">I'm reaching out about</label>
                  <select id="topic" name="topic" className="yk-field">
                    <option>Volunteering</option>
                    <option>Partnership / NGO collab</option>
                    <option>Hosting a drive at our school</option>
                    <option>Press / media</option>
                    <option>Something else</option>
                  </select>
                </div>
                <div>
                  <label className="yk-label" htmlFor="message">Message</label>
                  <textarea id="message" name="message" rows={5} required className="yk-field" placeholder="Tell us a bit about it." />
                </div>
                {error ? <p style={{ color: "var(--coral)", fontWeight: 700, margin: 0 }}>{error}</p> : null}
                <button type="submit" className="yk-btn coral" disabled={submitting} style={{ opacity: submitting ? 0.6 : 1 }}>
                  {submitting ? "Sending…" : "Send message →"}
                </button>
              </div>
            )}
          </form>
        </div>
      </section>
    </SiteLayout>
  );
}