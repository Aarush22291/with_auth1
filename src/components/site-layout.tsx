import type { ReactNode } from "react";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
    </>
  );
}

export function Marquee({ items }: { items: string[] }) {
  const doubled = [...items, ...items];
  return (
    <div className="yk-marquee" aria-label="Recent drives">
      <div className="yk-marquee-track">
        {doubled.map((t, i) => (
          <span key={i}>{t}</span>
        ))}
      </div>
    </div>
  );
}

export function PageHero({
  eyebrow,
  title,
  scrawl,
  lede,
}: { eyebrow?: string; title: string; scrawl?: string; lede?: string }) {
  return (
    <section className="yk-hero">
      <div className="yk-wrap" style={{ position: "relative", zIndex: 1 }}>
        {eyebrow ? (
          <span className="yk-chalk-sticker">🖍 <em>{eyebrow}</em></span>
        ) : null}
        <h1 style={{ color: "var(--chalk)", margin: "20px 0 14px", fontSize: "clamp(40px,5.5vw,68px)", lineHeight: 0.95 }}>
          {title}
          {scrawl ? <span className="scrawl" style={{ fontFamily: "Caveat, cursive", color: "var(--sun)", display: "block", fontSize: "1.3em", textTransform: "none", marginTop: 4 }}>{scrawl}</span> : null}
        </h1>
        {lede ? <p className="yk-lede">{lede}</p> : null}
      </div>
    </section>
  );
}