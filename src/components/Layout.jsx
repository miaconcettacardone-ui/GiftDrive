import { useEffect, useRef, useState } from "react";
import { useSite } from "../data/SiteContext.jsx";
import Icon from "./Icon.jsx";
import Newsletter from "./Newsletter.jsx";
import { IS_TEST_SITE } from "../lib/api.js";

// Every link on the site lives here, so the header, phone menu and footer match.
export const NAV = [
  { label: "Mission & Progress", href: "/" },
  { label: "Get Involved", href: "/get-involved.html" },
  { label: "Shopping Guide", href: "/shopping.html" },
  { label: "Our Crew", href: "/our-crew.html" },
  { label: "Need Help?", href: "/need-help.html" },
  { label: "Contact", href: "/contact.html" },
];
const MENU_GROUPS = [
  { title: "The drive", links: [
    { label: "Mission & live progress", href: "/" },
    { label: "Who it helps", href: "/#partners" },
    { label: "Key dates", href: "/#timeline" },
    { label: "Our crew: thank you!", href: "/our-crew.html" },
  ] },
  { title: "Before you give", links: [
    { label: "What we need", href: "/get-involved.html#needs" },
    { label: "Shopping guide", href: "/shopping.html" },
    { label: "The math behind the goal", href: "/the-math.html" },
  ] },
  { title: "Take part", links: [
    { label: "Donate items, money or time", href: "/get-involved.html#help" },
    { label: "Become a business sponsor", href: "/get-involved.html#sponsor" },
    { label: "Ask for help or tell us about someone", href: "/need-help.html" },
    { label: "Contact us", href: "/contact.html" },
    { label: "Support ProjectNEMO", href: "/get-involved.html#support-nemo" },
    { label: "Join the NEMO newsletter", href: "#newsletter" },
  ] },
];

const here = () => (typeof window === "undefined" ? "/" : window.location.pathname.replace(/index\.html$/, "") || "/");

// Links like /get-involved.html#needs: jump to that section once the page has drawn.
function useHashScroll() {
  const { loading } = useSite();
  useEffect(() => {
    if (loading || !window.location.hash) return;
    const el = document.getElementById(window.location.hash.slice(1));
    if (el) setTimeout(() => el.scrollIntoView({ block: "start" }), 50);
  }, [loading]);
}

function Header() {
  const [open, setOpen] = useState(false);
  const headerRef = useRef(null);
  useEffect(() => {
    // the phone menu sits right under the header and fills the rest of the screen
    if (open && headerRef.current) {
      document.documentElement.style.setProperty("--header-h", headerRef.current.getBoundingClientRect().bottom + "px");
    }
    document.body.classList.toggle("menu-open", open);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  const isActive = (href) => here() === href;

  return (
    <>
    <header className="topbar" ref={headerRef}>
      <div className="wrap topbar-inner">
        <a href="/" className="brand" aria-label="ProjectNEMO Holiday Gift Drive, home">
          <img src="/images/nemo-logo-nav-white-240.png" alt="Project NEMO" className="brand-logo" width="512" height="240" />
          <img src="/images/nemo-logo-round-white-640.png" alt="Project NEMO" className="brand-round" width="640" height="640" />
        </a>
        <nav className="nav-desktop" aria-label="Main">
          {NAV.map((l) => (
            <a key={l.href} href={l.href} className={isActive(l.href) ? "active" : ""} aria-current={isActive(l.href) ? "page" : undefined}>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="nav-right">
          <a href="/get-involved.html#help" className="nav-cta">Donate</a>
          <button
            type="button"
            className={`menu-btn ${open ? "is-open" : ""}`}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="menu-btn-bars" aria-hidden="true"><span /><span /><span /></span>
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          </button>
        </div>
      </div>
    </header>
    {/* outside the header, so it can fill the whole screen below it */}
    <div id="mobile-menu" className={`mobile-menu ${open ? "open" : ""}`} hidden={!open}>
        <div className="wrap">
          {MENU_GROUPS.map((g) => (
            <div key={g.title} className="mm-group">
              <p className="mm-title">{g.title}</p>
              {g.links.map((l) => (
                <a key={l.href + l.label} href={l.href} onClick={() => setOpen(false)}>
                  {l.label}
                </a>
              ))}
            </div>
          ))}
          <a href="/get-involved.html#help" className="btn btn-block mm-cta" onClick={() => setOpen(false)}>Get Involved</a>
          <p className="mm-emergency">Emergency? Call 911. Shelter, food or services: call or text 211.</p>
        </div>
      </div>
    </>
  );
}

function Footer() {
  const { S } = useSite();
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div className="footer-cols">
          {MENU_GROUPS.map((g) => (
            <div key={g.title}>
              <h4>{g.title}</h4>
              {g.links.map((l) => <a key={l.href + l.label} href={l.href}>{l.label}</a>)}
            </div>
          ))}
          <div>
            <h4>For volunteers</h4>
            <a href="/packing.html">Printable packing lists</a>
            <a href="/the-math.html">How the numbers work</a>
            <a href="/privacy.html">Privacy</a>
          </div>
        </div>
        <img src="/images/nemo-logo-round-white-640.png" alt="Project NEMO" className="footer-logo" width="640" height="640" loading="lazy" />
      </div>
      <div className="wrap footer-note"><p>{S.taxNote}</p></div>
      <div className="wrap footer-bottom">
        <span>© {new Date().getFullYear()} ProjectNEMO. All rights reserved.</span>
        <span>Nature · Education · Mission · Outreach</span>
        <span className="with-icon built">Built with <span className="heart"><Icon name="heart" /><span className="sr-only">love</span></span> for the planet</span>
      </div>
    </footer>
  );
}

export default function Layout({ children }) {
  useHashScroll();
  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      {IS_TEST_SITE && (
        <div className="test-banner" role="note">
          <strong>Test site.</strong> Forms here don't send anything. The real site is{" "}
          <a href="https://giftdrive.projectnemo.org">giftdrive.projectnemo.org</a>.
        </div>
      )}
      <Header />
      <main id="main">{children}</main>
      <Newsletter />
      <Footer />
    </>
  );
}

// Dark title band used at the top of the inner pages, as on projectnemo.org.
export function PageHero({ label, title, children }) {
  return (
    <section className="page-hero">
      <div className="wrap">
        <p className="page-hero-label">{label}</p>
        <h1>{title}</h1>
        {children && <p className="page-hero-lead">{children}</p>}
      </div>
    </section>
  );
}
