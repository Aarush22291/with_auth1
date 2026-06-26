import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { SiteLayout, Marquee } from "@/components/site-layout";
import { site } from "@/content/site";
import { listDrives } from "@/lib/drives.functions";

const drivesQuery = queryOptions({
  queryKey: ["drives", "all"],
  queryFn: () => listDrives(),
});

export const Route = createFileRoute("/drives/")({
  head: () => ({
    meta: [
      { title: "Drives — Yuvkriti" },
      { name: "description", content: "Field reports from Yuvkriti drives across India — spoken English, AI literacy, art therapy and more." },
      { property: "og:title", content: "Drives — Yuvkriti" },
      { property: "og:description", content: "Field reports from Yuvkriti drives across India." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(drivesQuery),
  component: DrivesIndex,
});

function DrivesIndex() {
  const { data: drives } = useSuspenseQuery(drivesQuery);
  return (
    <SiteLayout>
      <section className="yk-hero">
        <div className="yk-wrap" style={{ position: "relative", zIndex: 1 }}>
          <span className="yk-chalk-sticker">🖍 From the field · <em>{drives.length} drives logged</em></span>
          <h1 style={{ color: "var(--chalk)", margin: "20px 0 14px", fontSize: "clamp(40px,5.5vw,68px)", lineHeight: 0.95 }}>
            Drives.<br />
            <span className="scrawl" style={{ fontFamily: "Caveat, cursive", color: "var(--sun)", display: "block", fontSize: "1.3em", textTransform: "none", marginTop: 4 }}>
              the real stuff, in person.
            </span>
          </h1>
          <p className="yk-lede">Every drive is a syllabus we wrote because nobody else did. Tap a card to read the field report.</p>
        </div>
      </section>

      <Marquee items={site.marquee} />

      <section className="yk-section yk-ruled">
        <div className="yk-wrap">
          <div className="yk-shead">
            <span className="yk-eyebrow-pill">All drives</span>
            <h2>Field reports</h2>
          </div>
          <div className="yk-reel-strip">
            {drives.map((d) => (
              <Link key={d.slug} to="/drives/$slug" params={{ slug: d.slug }} className="yk-reel">
                <div className="yk-tape-reel" />
                <span className="loc">{d.location}</span>
                <span className="caption">{d.caption}</span>
              </Link>
            ))}
          </div>

          <div style={{ display: "grid", gap: 20, marginTop: 56 }}>
            {drives.map((d) => (
              <Link
                key={d.slug}
                to="/drives/$slug"
                params={{ slug: d.slug }}
                style={{ textDecoration: "none", color: "inherit" }}
              >
                <article
                  style={{
                    background: "#fff", border: "3px solid var(--ink)", borderRadius: 18,
                    padding: 28, display: "grid", gridTemplateColumns: "1fr auto", gap: 16, alignItems: "center",
                  }}
                >
                  <div>
                    <div className="yk-mono" style={{ fontSize: 12, opacity: 0.6, textTransform: "uppercase", letterSpacing: ".05em" }}>{d.location} · {d.tag}</div>
                    <h3 style={{ fontFamily: "Nunito, sans-serif", fontWeight: 900, fontSize: 22, margin: "8px 0 6px", textTransform: "none" }}>{d.title}</h3>
                    <p style={{ margin: 0, fontWeight: 600, opacity: 0.78 }}>{d.subtitle}</p>
                  </div>
                  <span className="yk-subject-tag">read →</span>
                </article>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}