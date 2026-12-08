import { useEffect, useRef, useState } from "react";

// Sticky "jump to" bar on the home page: one tap to any section, and it
// highlights where you are. Sits right under the header.
const LINKS = [
  { id: "progress", label: "Progress" },
  { id: "needs", label: "What we need" },
  { id: "help", label: "Get involved" },
  { id: "partners", label: "Who it helps" },
  { id: "timeline", label: "Dates" },
  { id: "guidelines", label: "Guidelines" },
  { id: "shop", label: "Where to shop" },
  { id: "thanks", label: "Thank you" },
  { id: "drive-bys", label: "Need help?" },
];

export default function JumpBar() {
  const [active, setActive] = useState("");
  const barRef = useRef(null);

  // keep the bar just under the header, whatever its height
  useEffect(() => {
    const fit = () => {
      const h = document.querySelector(".topbar")?.getBoundingClientRect().height || 60;
      document.documentElement.style.setProperty("--topbar-h", h + "px");
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  // which section is on screen
  useEffect(() => {
    const seen = new Map();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => seen.set(e.target.id, e.isIntersecting));
        setActive(LINKS.map((l) => l.id).find((id) => seen.get(id)) || "");
      },
      { rootMargin: "-35% 0px -60% 0px" }
    );
    const t = setInterval(() => {
      const els = LINKS.map((l) => document.getElementById(l.id)).filter(Boolean);
      if (els.length) { els.forEach((el) => io.observe(el)); clearInterval(t); }
    }, 300);
    return () => { clearInterval(t); io.disconnect(); };
  }, []);

  // keep the highlighted chip visible on narrow screens
  useEffect(() => {
    const chip = barRef.current?.querySelector(`[data-id="${active}"]`);
    const bar = barRef.current;
    if (chip && bar) bar.scrollTo({ left: chip.offsetLeft - bar.clientWidth / 2 + chip.clientWidth / 2, behavior: "smooth" });
  }, [active]);

  return (
    <nav className="jumpbar" aria-label="Jump to a section">
      <div className="wrap jumpbar-inner" ref={barRef}>
        {LINKS.map((l) => (
          <a key={l.id} data-id={l.id} href={"#" + l.id} className={active === l.id ? "on" : ""} aria-current={active === l.id ? "true" : undefined}>
            {l.label}
          </a>
        ))}
      </div>
    </nav>
  );
}

// Round "back to top" button that appears once you've scrolled a bit
export function ToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > 900);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <button type="button" className={`to-top ${show ? "show" : ""}`} aria-label="Back to top" tabIndex={show ? 0 : -1}
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
      ↑
    </button>
  );
}
