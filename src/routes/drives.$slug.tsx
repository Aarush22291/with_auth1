import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { SiteLayout } from "@/components/site-layout";
import { getDriveBySlug } from "@/lib/drives.functions";

function driveQuery(slug: string) {
  return queryOptions({
    queryKey: ["drives", "detail", slug],
    queryFn: () => getDriveBySlug({ data: { slug } }),
  });
}

export const Route = createFileRoute("/drives/$slug")({
  loader: async ({ params, context }) => {
    const drive = await context.queryClient.ensureQueryData(driveQuery(params.slug));
    if (!drive) throw notFound();
    return { drive };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.drive.title} — Yuvkriti` },
          { name: "description", content: loaderData.drive.subtitle },
          { property: "og:title", content: loaderData.drive.title },
          { property: "og:description", content: loaderData.drive.subtitle },
        ]
      : [{ title: "Drive — Yuvkriti" }],
  }),
  notFoundComponent: () => (
    <SiteLayout>
      <section className="yk-section">
        <div className="yk-wrap" style={{ textAlign: "center" }}>
          <h2>Drive not found</h2>
          <p style={{ marginTop: 12 }}>
            <Link to="/drives" className="yk-btn coral">Back to all drives</Link>
          </p>
        </div>
      </section>
    </SiteLayout>
  ),
  errorComponent: ({ error, reset }) => (
    <SiteLayout>
      <section className="yk-section">
        <div className="yk-wrap" style={{ textAlign: "center" }}>
          <h2>Something went wrong</h2>
          <p style={{ margin: "12px 0 24px", opacity: 0.7 }}>{error.message}</p>
          <button className="yk-btn coral" onClick={() => reset()}>Try again</button>
        </div>
      </section>
    </SiteLayout>
  ),
  component: DriveDetail,
});

function DriveDetail() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(driveQuery(slug));
  if (!data) return null;
  const drive = data;
  return (
    <SiteLayout>
      <section className="yk-hero">
        <div className="yk-wrap" style={{ position: "relative", zIndex: 1, maxWidth: 820 }}>
          <span className="yk-chalk-sticker">🖍 Field report · <em>{drive.location}</em></span>
          <h1 style={{ color: "var(--chalk)", margin: "20px 0 10px", fontSize: "clamp(36px,5vw,60px)", lineHeight: 1 }}>
            {drive.title}
          </h1>
          <span className="scrawl" style={{ fontFamily: "Caveat, cursive", color: "var(--sun)", fontSize: 28, display: "block" }}>{drive.subtitle}</span>
          <div style={{ marginTop: 22, display: "flex", gap: 10, flexWrap: "wrap" }}>
            <span className="yk-subject-tag">{drive.tag}</span>
            <span className="yk-subject-tag" style={{ background: "var(--chalk)" }}>{drive.location}</span>
          </div>
        </div>
      </section>

      <section className="yk-section yk-ruled">
        <div className="yk-wrap">
          <article className="yk-article">
            {drive.paragraphs.map((p: string, i: number) => (
              <p key={i}>{p}</p>
            ))}
            <div style={{ marginTop: 36, display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Link to="/drives" className="yk-btn outline">← All drives</Link>
              <Link to="/donate" className="yk-btn coral">Fund the next drive →</Link>
            </div>
          </article>
        </div>
      </section>
    </SiteLayout>
  );
}