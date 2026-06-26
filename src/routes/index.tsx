import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { SiteLayout, Marquee } from "@/components/site-layout";
import { site, programs, reportCard } from "@/content/site";
import { listDrives } from "@/lib/drives.functions";

const drivesQuery = queryOptions({
  queryKey: ["drives", "all"],
  queryFn: () => listDrives(),
});

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Yuvkriti — We take people. We teach them anyway." },
      { name: "description", content: "Yuvkriti is a youth-run NGO running free education drives — spoken English, life skills, safety, and AI literacy — for kids the system forgot to enrol." },
      { property: "og:title", content: "Yuvkriti — We take people. We teach them anyway." },
      { property: "og:description", content: "Free education drives across Gurugram, Bangalore and Chhattisgarh. 100% volunteer, youth-run." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(drivesQuery),
  component: Index,
});

function Index() {
  const { data: drives } = useSuspenseQuery(drivesQuery);
  return (
    <SiteLayout>
      {/* HERO */}
      <section className="yk-hero">
        <div className="yk-wrap yk-hero-grid">
          <div>
            <span className="yk-chalk-sticker">🖍 Youth-run · <em>100% volunteer</em> · est. 2025</span>
            <h1>
              We take<br />people.<br />
              <span className="scrawl" style={{ fontFamily: "Caveat, cursive", color: "var(--sun)", display: "block", fontSize: "1.45em", lineHeight: 1, textTransform: "none", marginTop: 4 }}>
                and teach them anyway.
              </span>
            </h1>
            <p className="yk-lede">
              Yuvkriti finds kids the system forgot to enrol — and runs the syllabus it skipped: spoken English, life skills, safety, and the confidence to use all three.
            </p>
            <div className="yk-ctas">
              <Link to="/drives" className="yk-btn white">Join a drive →</Link>
              <a href="#programs" className="yk-btn outline chalk">See the timetable</a>
            </div>
          </div>
          <div className="yk-collage" aria-hidden="true">
            <figure className="yk-polaroid yk-p1">
              <div className="yk-tape" /><div className="ph" />
              <figcaption>spoken english 🗣</figcaption>
              <div className="yk-badge-circle">EST<br />2025</div>
            </figure>
            <figure className="yk-polaroid yk-p2">
              <div className="yk-tape" /><div className="ph" />
              <figcaption>holi w/ the kids 🌈</figcaption>
            </figure>
            <figure className="yk-polaroid yk-p3">
              <div className="yk-tape" /><div className="ph" />
              <figcaption>art day, blr 🎨</figcaption>
            </figure>
            <figure className="yk-polaroid yk-p4">
              <div className="yk-tape" /><div className="ph" />
              <figcaption>book drive 📚</figcaption>
            </figure>
          </div>
        </div>
      </section>

      <Marquee items={site.marquee} />

      {/* MISSION */}
      <section className="yk-section dark">
        <div className="yk-wrap yk-mission">
          <p className="big">
            Nobody handed these kids a syllabus — so our volunteers, <span className="hl">students themselves,</span> built one and go teach it in person.
          </p>
          <div className="yk-pillrow">
            <span className="yk-pill">🎒 Kids &amp; teens, ages 10–17</span>
            <span className="yk-pill">🙋 All volunteers under 25</span>
            <span className="yk-pill">📍 Gurugram · Bangalore · Chhattisgarh</span>
            <span className="yk-pill">💸 Free for every child, funded from ₹5</span>
          </div>
        </div>
      </section>

      {/* PROGRAMS */}
      <section className="yk-section yk-ruled" id="programs">
        <div className="yk-wrap">
          <div className="yk-shead">
            <span className="yk-eyebrow-pill">Period 1 through 5</span>
            <h2>The timetable</h2>
            <p>Five subjects, taught as field drives rather than lectures — repeated wherever a community needs them.</p>
          </div>
          <div className="yk-timetable">
            {programs.map((p) => (
              <div key={p.code} className={`yk-period ${p.colorClass}`}>
                <div className="yk-slot">{p.code}</div>
                <div className="content">
                  <div className="text">
                    <h3>{p.title}</h3>
                    <p>{p.desc}</p>
                  </div>
                  <span className="yk-subject-tag">{p.tag}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* REPORT CARD */}
      <section className="yk-section board" id="impact">
        <div className="yk-wrap">
          <div className="yk-shead">
            <span className="yk-eyebrow-pill">End of term</span>
            <h2>Our report card</h2>
            <p>We grade ourselves the way we'd grade a student — honestly, including where we still need to improve.</p>
          </div>
          <div className="yk-reportcard">
            <div className="yk-rc-header">
              <b>Yuvkriti — term report</b>
              <span className="yk-mono">FY 2025–26</span>
            </div>
            {reportCard.map((r) => (
              <div key={r.subj} className="yk-grade-row">
                <span className="subj">{r.subj}</span>
                <span className="score yk-mono">{r.score}</span>
                <span className={`yk-grade ${r.gradeClass}`}>{r.grade}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* RECENT DRIVES */}
      <section className="yk-section yk-ruled" id="drives">
        <div className="yk-wrap">
          <div className="yk-shead">
            <span className="yk-eyebrow-pill">From the field</span>
            <h2>Recent drives</h2>
            <p>Scroll through — like a reel feed but for the real thing.</p>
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
        </div>
      </section>

      {/* INVOLVE */}
      <section className="yk-section">
        <div className="yk-wrap">
          <div className="yk-shead">
            <span className="yk-eyebrow-pill">Get in</span>
            <h2>Pick your move</h2>
            <p>Every drive runs on people who showed up. No experience needed — just intention.</p>
          </div>
          <div className="yk-involve-grid">
            <div className="yk-icard v1">
              <div className="blob-deco" />
              <span className="hand-label">no experience needed</span>
              <h3>Volunteer with us</h3>
              <p>Join PR, social, technical or on-ground teams. Open to students 14+ — we train you as you go.</p>
              <Link to="/contact" className="yk-btn">Apply now →</Link>
            </div>
            <div className="yk-icard v2">
              <div className="blob-deco" />
              <span className="hand-label">starts at ₹5</span>
              <h3>Chip in a donation</h3>
              <p>₹5 buys a page of stationery. Small, recurring gifts keep every workshop free for every child.</p>
              <Link to="/donate" className="yk-btn">Donate →</Link>
            </div>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
