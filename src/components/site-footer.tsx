import { Link } from "@tanstack/react-router";
import { site } from "@/content/site";

export function SiteFooter() {
  return (
    <footer className="yk-footer">
      <div className="yk-wrap yk-foot-grid">
        <Link to="/" className="yk-logo">
          <span className="yk-logo-chip">Y</span><b>YUVKRITI</b>
        </Link>
        <div className="yk-foot-links">
          <a href={site.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>
          <Link to="/drives">Drives</Link>
          <Link to="/donate">Donate</Link>
          <Link to="/contact">Contact</Link>
        </div>
        <span className="yk-foot-note">{site.location} · est. 2025 · youth-run, always.</span>
      </div>
    </footer>
  );
}