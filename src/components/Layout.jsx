import { useEffect, useRef, useState } from "react";
import { useSite } from "../data/SiteContext.jsx";
import Icon from "./Icon.jsx";
import Newsletter from "./Newsletter.jsx";
import { IS_TEST_SITE } from "../lib/api.js";

// Every link on the site lives here, so the header, phone menu and footer match.
export const NAV = [
  { label: "Progress", href: "/#progress" },
  { label: "What We Need", href: "/#needs" },
  { label: "The Math", href: "/the-math.html" },
  { label: "Who It Helps", href: "/#partners" },
  { label: "Where to Shop", href: "/#shop" },
  { label: "Need Help?", href: "/#drive-bys" },
  { label: "Contact", href: "/contact.html" },
];
const MENU_GROUPS = [
  { title: "The drive", links: [
    { label: "Live progress", href: "/#progress" },
    { label: "What we need", href: "/#needs" },
    { label: "Who it helps", href: "/#partners" },
    { label: "Key dates", href: "/#timeline" },
  ] },
  { title: "Before you give", links: [
    { label: "Donation guidelines", href: "/#guidelines" },
    { label: "Where to shop", href: "/#shop" },
    { label: "The math behind the goal", href: "/the-math.html" },
  ] },
  { title: "Take part", links: [
    { label: "Donate items, money or time", href: "/#help" },
    { label: "Ask for help or tell us about someone", href: "/#drive-bys" },
    { label: "Contact us", href: "/contact.html" },
    { label: "Support ProjectNEMO", href: "/#support-nemo" },
    { label: "Join the NEMO newsletter", href: "#newsletter" },
  ] },
];

const here = () => (typeof window === "undefined" ? "/" : window.location.pathname.replace(/index\.html$/, ""));
const isHome = () => here() === "/" || here() === "";

// Highlights the menu link for the section on screen (home page only).
function useActiveSection() {
  const [active, setActive] = useState("");
  useEffect(() => {
    if (!isHome()) {
      setActive(here());
      return;
    }
    const ids = ["progress", "needs", "partners", "shop", "help", "drive-bys"];
    const seen = new Map();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => seen.set(e.target.id, e.isIntersecting));
        const first = ids.find((id) => seen.get(id));
        setActive(first ? "/#" + first : "");
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    const t = setInterval(() => {
      const els = ids.map((id) => document.getElementById(id)).filter(Boolean);
      if (els.length) {
        els.forEach((el) => io.observe(el));
        clearInterval(t);
      }
    }, 300);
    return () => { clearInterval(t); io.disconnect(); };
  }, []);
  return active;
}

function Header() {
  const [open, setOpen] = useState(false);
  const active = useActiveSection();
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
  const isActive = (href) => active === href || (href.endsWith(".html") && here().endsWith(href.slice(1)));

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
          <a href="/#help" className="nav-cta">Get Involved</a>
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
          <a href="/#help" className="btn btn-block mm-cta" onClick={() => setOpen(false)}>Get Involved</a>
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
