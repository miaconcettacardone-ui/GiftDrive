import { useEffect, useRef, useState } from "react";
import { useSite } from "../../data/SiteContext.jsx";
import { Section } from "../../components/Bits.jsx";
import Icon from "../../components/Icon.jsx";
import { fmtDate, money0, num } from "../../lib/format.js";

export function Hero() {
  const { S, people, animals, totalUnits, grandTotal, loading } = useSite();
  const deadline = S.timeline.find((t) => /drop-off/i.test(t.label)) || S.timeline[0];
  const sum = (a) => a.reduce((s, c) => s + c.packages, 0);
  return (
    <section className="hero">
      <div className="wrap hero-inner">
        <div>
          <p className="hero-eyebrow">ProjectNEMO · {S.driveName}</p>
          <h1>Wrapping Up the Holidays for <em>People &amp; Animals</em> in Need</h1>
          {String(S.mission || "").split(/\n\s*\n|\n/).filter((t) => t.trim()).map((t, i) => (
            <p key={i} className={i === 0 ? "lead" : "lead lead-more"}>{t.trim()}</p>
          ))}
          {S.missionExtra && <p className="sub">{S.missionExtra}</p>}
          <div className="hero-cta">
            <a href="/get-involved.html" className="btn">Donate or Volunteer</a>
            <a href="/get-involved.html#needs" className="btn btn-ghost-light">See the Full List</a>
          </div>
        </div>
        <div className={`stats ${loading ? "is-loading" : ""}`}>
          <div className="stat"><b>{num(sum(people))}</b><span>care packages for people</span></div>
          <div className="stat"><b>{num(sum(animals))}</b><span>shelter supply bundles</span></div>
          <div className="stat"><b>{num(totalUnits)}</b><span>items to collect</span></div>
          <div className="stat"><b>{S.orgs.length}</b><span>local organizations</span></div>
          <a className="stat wide" href="/the-math.html">
            <b>{money0(grandTotal)}</b>
            <span>total goal · items due {deadline ? fmtDate(deadline.date) : ""} · see the math →</span>
          </a>
        </div>
      </div>
    </section>
  );
}

export function Progress() {
  const d = useSite();
  const { S, raised, pct, grandTotal, itemValue, moneyPledged, received, spent, volunteers, pkgsDoneTotal, totalPackages, unitsPledged, totalUnits } = d;
  // Counts down to the last "... close" date on the timeline (the last day anyone can give).
  const closes = S.timeline.filter((t) => /\bclose/i.test(t.label));
  const close = closes[closes.length - 1];
  let daysLeft = "";
  if (close) {
    const n = Math.ceil((new Date(close.date + "T23:59:59") - new Date()) / 86400000);
    daysLeft = n > 1 ? `${n} days left to give` : n === 1 ? "Last day to give" : "Donations are closed";
  }
  const groups = [
    ...d.categories.map((c) => {
      const need = c.packages * c.items.length;
      const have = c.items.reduce((s, i) => s + d.got(i.id), 0);
      return { id: c.id, icon: c.icon, label: c.name, have, need, sub: `${d.pkgsDone(c)} of ${c.packages} ${d.unitWord(c, c.packages)} complete` };
    }),
    ...d.supplies.map((g) => ({
      id: g.id, icon: g.icon, label: g.name,
      have: g.items.reduce((s, b) => s + d.got(b.id), 0),
      need: g.items.reduce((s, b) => s + b.qty, 0),
      sub: `${g.items.filter((b) => d.got(b.id) >= b.qty).length} of ${g.items.length} supplies covered`,
    })),
  ];
  return (
    <Section id="progress" className="progress-section" label="Live progress" title="Where We Are"
      lead={`${raised > 0 || volunteers ? "Updated live as people sign up." : "No pledges yet. Yours could be the first."} ${daysLeft}${close ? ` (closes ${fmtDate(close.date)}).` : ""}`}>
      <div className="progress-top">
        <div className="progress-main card">
          <div className="progress-head"><b>{money0(raised)} pledged</b><span>{Math.round(pct)}% of {money0(grandTotal)}</span></div>
          <div className="bar big" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin="0" aria-valuemax="100" aria-label="Progress toward the goal">
            <span style={{ width: pct.toFixed(1) + "%" }} />
          </div>
          <p className="muted">{money0(itemValue)} in items · {money0(moneyPledged)} in money pledges · <a href="/the-math.html">how far is left →</a></p>
        </div>
        <div className="progress-stats">
          <div className="pstat"><b>{pkgsDoneTotal}<small> / {num(totalPackages)}</small></b><span>packages &amp; bundles fully covered</span></div>
          <div className="pstat"><b>{num(unitsPledged)}<small> / {num(totalUnits)}</small></b><span>items pledged</span></div>
          <div className="pstat"><b>{money0(moneyPledged)}</b><span>money pledged</span></div>
          <div className="pstat"><b>{volunteers}</b><span>volunteers signed up</span></div>
        </div>
      </div>
      <div className="money-ledger card">
        <div><span>Money pledged</span><b>{money0(moneyPledged)}</b></div>
        <div><span>Received so far</span><b>{money0(received)}</b></div>
        <div><span>Spent on gifts &amp; supplies</span><b>{money0(spent)}</b></div>
        <div><span>On hand</span><b>{money0(Math.max(0, received - spent))}</b></div>
        <p className="hint">Updated from our records as payments arrive and receipts come in. {S.taxNote}</p>
      </div>
      <details className="cat-progress-toggle">
        <summary>Progress by package and wishlist</summary>
        <div className="cat-progress">
          {groups.map((g) => {
            const gp = g.need ? Math.round((g.have / g.need) * 100) : 0;
            return (
              <div className="cp" key={g.id}>
                <div className="cp-head"><strong className="with-icon"><Icon name={g.icon} /> {g.label}</strong><span>{gp}%</span></div>
                <div className="bar"><span style={{ width: gp + "%" }} /></div>
                <small>{num(g.have)} of {num(g.need)} items · {g.sub}</small>
              </div>
            );
          })}
        </div>
      </details>
    </Section>
  );
}

// Side-scrolling row of cards with arrow buttons (swipe on phones).
function Slider({ children }) {
  const track = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const check = () => {
    const t = track.current;
    if (t) setEdge({ start: t.scrollLeft < 8, end: t.scrollLeft + t.clientWidth > t.scrollWidth - 8 });
  };
  useEffect(() => {
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, [children]);
  const go = (dir) => {
    const t = track.current;
    t.scrollBy({ left: dir * Math.max(t.clientWidth * 0.85, 280), behavior: "smooth" });
  };
  return (
    <div className="slider">
      <button type="button" className="slider-btn prev" aria-label="Previous partners" disabled={edge.start} onClick={() => go(-1)}>‹</button>
      <div className="slider-track" ref={track} onScroll={check}>{children}</div>
      <button type="button" className="slider-btn next" aria-label="More partners" disabled={edge.end} onClick={() => go(1)}>›</button>
    </div>
  );
}

export function Partners() {
  const { S, categories, supplies, isPartner } = useSite();
  const card = (o) => {
    const cats = [...categories, ...supplies].filter((c) => Array.isArray(c.goesTo) && c.goesTo.includes(o.id)).map((c) => c.name);
    return (
      <div className="org" key={o.id}>
        <h4>{o.name}</h4>
        <p>{o.type}{o.city ? ` · ${o.city}` : ""}</p>
        {o.about && <p>{o.about}</p>}
        {cats.length > 0 && <p>Receives: {cats.join(", ")}</p>}
        <div className="row">
          <span className={`pill ${isPartner(o) ? "ok" : ""}`}>{{ confirmed: "Confirmed", interested: "Interested", direct: "Direct to families" }[o.status] || "Contacting"}</span>
          {(o.site || o.link) && (
            <span className="org-links">
              {o.site && <a href={o.site} target="_blank" rel="noopener noreferrer">Website ↗</a>}
              {o.link && <a href={o.link} target="_blank" rel="noopener noreferrer">Wishlist ↗</a>}
            </span>
          )}
        </div>
      </div>
    );
  };
  const by = (s) => S.orgs.filter((o) => (s === "contacting" ? o.status === "contacting" || !o.status : o.status === s));
  const confirmed = by("confirmed");
  return (
    <Section id="partners" className="alt" label="Our partners" title="Who It Helps"
      lead="Every donated item, and every dollar pledged (which we spend only on supplies from this list), goes to families in our community and to local organizations across Pinellas County and Tampa Bay.">
      <h3 className="h3">Families We Support Directly</h3>
      <div className="orgs">{by("direct").map(card)}</div>
      {by("confirmed").length > 0 && (<>
        <h3 className="h3 mt">Confirmed Partners</h3>
        <p className="muted">Agreed to receive donations from this drive.</p>
        <Slider>{confirmed.map(card)}</Slider>
      </>)}
      {by("interested").length > 0 && (<>
        <h3 className="h3 mt">Interested: Finalising Details</h3>
        <p className="muted">Told us they'd welcome donations. We're confirming exactly what they need and how to deliver.</p>
        <div className="orgs">{by("interested").map(card)}</div>
      </>)}
      {by("contacting").length > 0 && (
        <details className="more-orgs">
          <summary>Organizations we're still contacting ({by("contacting").length})</summary>
          <p className="muted">We've reached out and are waiting to hear back. Some hospitals need Child Life approval first. We won't promise anyone a set number of packages until they confirm. If an organization can't accept, its packages go to a partner serving the same group.</p>
          <div className="orgs">{by("contacting").map(card)}</div>
        </details>
      )}
    </Section>
  );
}

export function Timeline() {
  const { S } = useSite();
  return (
    <Section id="timeline" className="section-dark" label="Key dates" title="Timeline">
      <ol className="timeline">
        {S.timeline.map((t) => (
          <li key={t.date + t.label}>
            <time dateTime={t.date}>{t.dateLabel || fmtDate(t.date)}</time>
            <h4>{t.label}</h4>
            <p>{t.detail}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}

export function Guidelines() {
  return (
    <Section id="guidelines" narrow label="Before you shop" title="Donation Guidelines">
      <ul className="guide-list">
        <li><strong>Care packages are brand-new only.</strong> They're gifts, so everything in a package should be new and unused. Keep items in their original packaging where possible.</li>
        <li>
          <strong>Gently used items are welcome too</strong>, outside the care packages, if they're clean and in great condition:
          <ul className="used-list">
            <li><b>Kids:</b> books, puzzles, board games and toys, given straight to families our volunteers deliver to.</li>
            <li><b>Adults:</b> coats, jackets, clothes, shoes and books, for adult shelters.</li>
            <li><b>Animals:</b> towels, flat sheets and blankets, for animal shelters (no fitted sheets, pillows or knitted blankets).</li>
          </ul>
          Put them in a separate bag labeled "Gently used" plus who it's for (for example "Gently used · kids"), and bring it to any drop-off time.
        </li>
        <li><strong>Always new, never used:</strong> underwear, socks, pajamas, toiletries, opened food (for people or pets), stuffed animals and other plush toys, and baby items like bottles, pacifiers, teethers, car seats and cribs. Our children's hospitals, CASA and Children's Home Network only accept new items, so used kids' items never go to them.</li>
        <li><strong>Stick to the list.</strong> Shelters and rescues asked for these specific items. If you'd like to swap something, <a href="/contact.html">contact us</a> first.</li>
        <li><strong>Wrapping is optional.</strong> Unwrapped is fine; we'll wrap at the contest. If you do wrap, please don't write on the wrapping. Put a sticky note on each gift saying what's inside and which package it's for (for example "Kids 4–8 · crayons"). Toys for kids and teens should stay unwrapped and in their original packaging, because our hospital partners need to check them.</li>
        <li><strong>Ordering online?</strong> Check the delivery date before you buy, so everything arrives in time for your drop-off or pickup.</li>
        <li><strong>Outside the area?</strong> If you live more than 50 miles outside Pinellas County, please drop your items off yourself or donate money or time instead. We can't pick items up, pay for shipping or delivery, or count on shipped packages arriving on time and undamaged.</li>
        <li><strong>Keep your donation together.</strong> If you're giving several items, put them all in one box or bag with your name on it, so nothing gets separated or lost.</li>
        <li><strong>Hospitals and some shelters inspect donations.</strong> We confirm each partner's policy (for example on plush toys and blankets) before delivery.</li>
        <li><strong>Drop off or we pick up.</strong> Drop them off any time before the deadline, or ask us to pick up from you (Pinellas County addresses only). Either way, we'll contact you to find a time that works.</li>
        <li><strong>Money pledges</strong> are spent only on supplies from this list, for the packages or organizations you choose.</li>
      </ul>
    </Section>
  );
}

export function Shop() {
  const { S } = useSite();
  const due = S.timeline.find((t) => /drop-off/i.test(t.label));
  const dueText = due ? fmtDate(due.date, { weekday: "long", month: "long", day: "numeric" }) : "the drop-off deadline";
  const pills = (list) => (list || []).map((x) => (
    <a key={x.name} className="shop-pill" href={x.url} target="_blank" rel="noopener noreferrer"><strong>{x.name} ↗</strong><span>{x.for}</span></a>
  ));
  const maps = (store) => "https://www.google.com/maps/search/" + encodeURIComponent(store + " Pinellas County FL");
  return (
    <Section id="shop" className="alt" label="Before you buy" title="Where to Shop"
      lead="Every item on our list has its own shopping links, here and in your confirmation email. These are good places to start, online or around Pinellas County.">
      <div className="distance-note"><strong>More than 50 miles from Pinellas County?</strong> Please drop your items off yourself, or donate money or your time instead. We can't pick items up, pay for shipping or delivery, or count on shipped packages arriving on time and undamaged.</div>
      <h3 className="h3 mt">Shop online</h3>
      <p className="tip tip-warn"><strong>Ordering online?</strong> Check the delivery date before you buy. Everything needs to reach you in time for your drop-off or pickup (items are due by {dueText}). If it won't arrive in time, pick a faster option or buy in store.</p>
      <div className="shop-online">{pills(S.shopOnline)}</div>
      <h3 className="h3 mt">Buying a lot? Bulk and wholesale sites</h3>
      <p className="muted">Cheaper per item when you're buying for a whole list or a group. Check shipping times: most ship in cases and can take a week or more.</p>
      <div className="shop-online">{pills(S.shopBulk)}</div>
      <h3 className="h3 mt">In person around Pinellas County</h3>
      <p className="muted">Each store opens Google Maps so you can pick the one closest to you.</p>
      <div className="shop-grid">
        {(S.shopLocal || []).map((g) => (
          <div className="shop-card" key={g.title}>
            <h4>{g.title}</h4>
            <p>{g.stores.map((n, i) => <span key={n}>{i > 0 && " · "}<a href={maps(n)} target="_blank" rel="noopener noreferrer">{n}</a></span>)}</p>
          </div>
        ))}
      </div>
      <p className="fineprint">Prices, stock and store hours change. Our prices are estimates, so check before you buy.</p>
    </Section>
  );
}
