import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { SiteLayout } from "@/components/site-layout";
import { supabase } from "@/integrations/supabase/client";
import { upiConfig } from "@/content/site";

export const Route = createFileRoute("/donate")({
  head: () => ({
    meta: [
      { title: "Donate — Yuvkriti" },
      { name: "description", content: "₹5 buys a page of stationery. Small recurring gifts keep every Yuvkriti workshop free for every child." },
      { property: "og:title", content: "Donate — Yuvkriti" },
      { property: "og:description", content: "₹5 buys a page of stationery. Keep every workshop free for every child." },
    ],
  }),
  component: Donate,
});

const PRESETS = [100, 500, 1000, 2500];

// Builds a standard UPI deep link. Every UPI app (GPay, PhonePe, Paytm,
// BHIM, etc.) understands this exact URL format — no SDK or API key needed.
function buildUpiLink(amountInr: number, note: string): string {
  const params = new URLSearchParams({
    pa: upiConfig.upiId, // payee address (the UPI ID)
    pn: upiConfig.payeeName, // payee name
    am: amountInr.toFixed(2), // amount
    cu: "INR",
    tn: note, // transaction note
  });
  return `upi://pay?${params.toString()}`;
}

// Renders the UPI link as a scannable QR code image via a public,
// no-signup QR generation endpoint. This avoids adding a new npm
// dependency just to draw a QR code client-side.
function buildQrImageUrl(data: string): string {
  return `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(data)}`;
}

function Donate() {
  const [amount, setAmount] = useState<number>(500);
  const [custom, setCustom] = useState<string>("");
  const [frequency, setFrequency] = useState<"one-time" | "monthly">("one-time");
  const [done, setDone] = useState(false);
  const [paid, setPaid] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [donorName, setDonorName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [error, setError] = useState<string | null>(null);

  const final = custom ? Number(custom) : amount;
  const upiConfigured = Boolean(upiConfig.upiId);

  async function handleSubmit() {
    setError(null);
    if (!final || final < 5) { setError("Minimum donation is ₹5."); return; }
    setSubmitting(true);
    const { error: dbError } = await supabase.from("donation_intents").insert({
      amount_inr: Math.floor(final),
      frequency,
      donor_name: donorName.trim() || null,
      donor_email: donorEmail.trim() || null,
    });
    setSubmitting(false);
    if (dbError) {
      console.error(dbError);
      setError("Couldn't record your donation right now. Please try again.");
      return;
    }
    setPaid(false);
    setDone(true);
  }

  const upiNote = `Yuvkriti donation${donorName.trim() ? ` - ${donorName.trim()}` : ""}`;
  const upiLink = upiConfigured ? buildUpiLink(Math.floor(final), upiNote) : "";
  const qrImageUrl = upiConfigured ? buildQrImageUrl(upiLink) : "";

  return (
    <SiteLayout>
      <section className="yk-hero">
        <div className="yk-wrap" style={{ position: "relative", zIndex: 1 }}>
          <span className="yk-chalk-sticker">🖍 100% volunteer · <em>every rupee = stationery, transport, snacks</em></span>
          <h1 style={{ color: "var(--chalk)", margin: "20px 0 14px", fontSize: "clamp(40px,5.5vw,68px)", lineHeight: 0.95 }}>
            Chip in.<br />
            <span style={{ fontFamily: "Caveat, cursive", color: "var(--sun)", display: "block", fontSize: "1.3em", textTransform: "none", marginTop: 4 }}>
              starts at ₹5 ✨
            </span>
          </h1>
          <p className="yk-lede">No overhead, no salaries. Your donation goes straight into the next drive — books, kits, travel, a pizza party at the end.</p>
        </div>
      </section>

      <section className="yk-section yk-ruled">
        <div className="yk-wrap" style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr", gap: 48, alignItems: "start" }}>
          <div>
            <div className="yk-shead">
              <span className="yk-eyebrow-pill">Where it goes</span>
              <h2 style={{ fontSize: 36 }}>The math.</h2>
            </div>
            <ul style={{ listStyle: "none", padding: 0, display: "grid", gap: 14 }}>
              {[
                { amt: "₹100", what: "A full notebook + pencil kit for one child." },
                { amt: "₹500", what: "Storybooks for an entire reading session." },
                { amt: "₹1,000", what: "Transport for two volunteers on a field drive." },
                { amt: "₹2,500", what: "Sponsors a child's full 7-day workshop." },
              ].map((row) => (
                <li key={row.amt} style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: 14, alignItems: "center", padding: "14px 16px", background: "#fff", border: "3px solid var(--ink)", borderRadius: 14 }}>
                  <span style={{ fontFamily: "Anton, sans-serif", fontSize: 22, color: "var(--coral)" }}>{row.amt}</span>
                  <span style={{ fontWeight: 700 }}>{row.what}</span>
                </li>
              ))}
            </ul>
          </div>

          <div style={{ background: "#fff", border: "3px solid var(--ink)", borderRadius: 22, padding: 32 }}>
            {done ? (
              upiConfigured ? (
                <div style={{ textAlign: "center", padding: "8px 8px 16px" }}>
                  {paid ? (
                    <>
                      <div style={{ fontFamily: "Caveat, cursive", fontWeight: 700, fontSize: 36, color: "var(--teal)" }}>thank you 💛</div>
                      <p style={{ margin: "12px 0 24px", fontWeight: 700 }}>
                        We've noted your ₹{Math.floor(final).toLocaleString("en-IN")} donation. If you'd like a receipt, drop us a line on the Contact page.
                      </p>
                      <button type="button" className="yk-btn" onClick={() => { setDone(false); setPaid(false); }}>Donate again</button>
                    </>
                  ) : (
                    <>
                      <p style={{ margin: "0 0 16px", fontWeight: 700 }}>
                        Scan with any UPI app to pay ₹{Math.floor(final).toLocaleString("en-IN")}{frequency === "monthly" ? " (set up the repeat manually for now)" : ""}:
                      </p>
                      <img
                        src={qrImageUrl}
                        alt="UPI QR code"
                        width={240}
                        height={240}
                        style={{ margin: "0 auto", borderRadius: 12, border: "3px solid var(--ink)" }}
                      />
                      <p className="yk-mono" style={{ margin: "16px 0 4px", fontSize: 12, opacity: 0.6, textTransform: "uppercase", letterSpacing: ".05em" }}>
                        or, on your phone
                      </p>
                      <a
                        href={upiLink}
                        className="yk-btn coral"
                        style={{ display: "inline-block", marginTop: 6 }}
                      >
                        Pay ₹{Math.floor(final).toLocaleString("en-IN")} with UPI app →
                      </a>
                      <p style={{ margin: "20px 0 0", fontSize: 13, opacity: 0.65 }}>
                        Once you've paid, tap below so we know to expect it.
                      </p>
                      <button type="button" className="yk-btn" style={{ marginTop: 10 }} onClick={() => setPaid(true)}>
                        I've completed the payment
                      </button>
                      <p style={{ marginTop: 18 }}>
                        <button
                          type="button"
                          onClick={() => { setDone(false); setPaid(false); }}
                          style={{ background: "none", border: "none", textDecoration: "underline", cursor: "pointer", fontSize: 13, opacity: 0.6 }}
                        >
                          Change amount
                        </button>
                      </p>
                    </>
                  )}
                </div>
              ) : (
                <div style={{ textAlign: "center", padding: "40px 8px" }}>
                  <div style={{ fontFamily: "Caveat, cursive", fontWeight: 700, fontSize: 36, color: "var(--teal)" }}>thank you 💛</div>
                  <p style={{ margin: "12px 0 24px", fontWeight: 700 }}>
                    Your pledge of ₹{Math.floor(final).toLocaleString("en-IN")} {frequency === "monthly" ? "every month" : "once"} is recorded.
                    Online payment isn't switched on yet — we'll reach out by email shortly to arrange it.
                  </p>
                  <button type="button" className="yk-btn" onClick={() => setDone(false)}>Change amount</button>
                </div>
              )
            ) : (
              <>
                <div style={{ display: "flex", gap: 8, marginBottom: 22, background: "var(--notebook)", border: "3px solid var(--ink)", borderRadius: 999, padding: 4 }}>
                  {(["one-time", "monthly"] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setFrequency(f)}
                      className="yk-mono"
                      style={{
                        flex: 1, padding: "10px 14px", border: "none", cursor: "pointer",
                        borderRadius: 999, fontWeight: 700, textTransform: "uppercase", fontSize: 12,
                        background: frequency === f ? "var(--ink)" : "transparent",
                        color: frequency === f ? "var(--sun)" : "var(--ink)",
                      }}
                    >
                      {f === "one-time" ? "One-time" : "Monthly"}
                    </button>
                  ))}
                </div>

                <span className="yk-label">Choose an amount (₹)</span>
                <div className="yk-amounts" style={{ marginBottom: 18 }}>
                  {PRESETS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      className={`yk-amount${!custom && amount === p ? " active" : ""}`}
                      onClick={() => { setAmount(p); setCustom(""); }}
                    >
                      ₹{p.toLocaleString("en-IN")}
                    </button>
                  ))}
                </div>

                <span className="yk-label">Or a custom amount</span>
                <input
                  type="number"
                  min={5}
                  className="yk-field"
                  placeholder="₹ any amount (min ₹5)"
                  value={custom}
                  onChange={(e) => setCustom(e.target.value)}
                />

                <div style={{ display: "grid", gap: 14, marginTop: 22 }}>
                  <div>
                    <span className="yk-label">Your name (optional)</span>
                    <input
                      type="text"
                      className="yk-field"
                      placeholder="So we can thank you"
                      value={donorName}
                      onChange={(e) => setDonorName(e.target.value)}
                    />
                  </div>
                  <div>
                    <span className="yk-label">Email (optional)</span>
                    <input
                      type="email"
                      className="yk-field"
                      placeholder="For the receipt"
                      value={donorEmail}
                      onChange={(e) => setDonorEmail(e.target.value)}
                    />
                  </div>
                </div>

                {error ? <p style={{ color: "var(--coral)", fontWeight: 700, margin: "12px 0 0" }}>{error}</p> : null}

                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={submitting || !final || final < 5}
                  className="yk-btn coral"
                  style={{ marginTop: 22, width: "100%", padding: "16px 24px", fontSize: 16, opacity: submitting || !final || final < 5 ? 0.5 : 1 }}
                >
                  {submitting ? "Recording…" : `Donate ₹${(final || 0).toLocaleString("en-IN")} ${frequency === "monthly" ? "/ month" : ""} →`}
                </button>
                <p className="yk-mono" style={{ marginTop: 12, textAlign: "center", fontSize: 11, opacity: 0.55, textTransform: "uppercase", letterSpacing: ".05em" }}>
                  {upiConfigured ? "pay instantly via UPI · 80G receipt on request" : "secure checkout · 80G receipt on request"}
                </p>
              </>
            )}
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}