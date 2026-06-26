import { Link } from "@tanstack/react-router";
import { useState } from "react";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="yk-header">
      <nav className="yk-nav yk-wrap">
        <Link to="/" className="yk-logo" onClick={() => setOpen(false)}>
          <span className="yk-logo-chip">Y</span>
          <b>YUVKRITI</b>
        </Link>
        <div className={`yk-navlinks${open ? " open" : ""}`}>
          <Link to="/" activeOptions={{ exact: true }} activeProps={{ className: "active" }} onClick={() => setOpen(false)}>Home</Link>
          <Link to="/drives" activeProps={{ className: "active" }} onClick={() => setOpen(false)}>Drives</Link>
          <Link to="/contact" activeProps={{ className: "active" }} onClick={() => setOpen(false)}>Contact</Link>
          <Link to="/donate" className="yk-btn coral" onClick={() => setOpen(false)}>Donate</Link>
        </div>
        <button
          type="button"
          className="yk-navtoggle"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span /><span /><span />
        </button>
      </nav>
    </header>
  );
}