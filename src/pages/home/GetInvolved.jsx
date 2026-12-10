import { useEffect, useMemo, useRef, useState } from "react";
import { useSite } from "../../data/SiteContext.jsx";
import Icon from "../../components/Icon.jsx";
import { buyLinks, mapsLink } from "../../lib/derive.js";
import { fmtDate, money, money0, plural } from "../../lib/format.js";
import { send, startCheckout } from "../../lib/api.js";

const EMPTY = {
  firstName: "", lastName: "", email: "", phone: "", organization: "", contactPref: "Email", notes: "", website: "",
  handoff: "", dropoffSlot: "", dropoffOther: "", pickupStreet: "", pickupCity: "", pickupZip: "", pickupTimes: "",
  pickupInPinellas: false, pickupContact: false, wrap: "", itemPromise: false, thankPublicly: false, sponsor: false, bizSite: "", monthly: false,
  amount: "", paidAlready: false, allocAnywhere: true, allocByOrg: false, allocByThings: false,
  canDrive: "", groupSize: "1", timeOffered: "", serviceHours: false, school: "", showPromise: false,
  newsletter: false,
};
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

function Qty({ value, onChange, max, label }) {
  return (
    <input className="qty" type="number" min="1" step="1" inputMode="numeric" value={value} max={max}
      aria-label={`How many ${label}`}
      onChange={(e) => onChange(Math.max(1, Math.min(max || Infinity, parseInt(e.target.value) || 1)))} />
  );
}

// One tick-box row: name, price, quantity
function PickRow({ id, label, sub, cost, qty, onToggle, onQty, disabled, max }) {
  const checked = qty > 0;
  return (
    <div className={`pick-row ${disabled ? "over" : ""}`}>
      <label className="pick-check">
        <input type="checkbox" checked={checked} disabled={disabled && !checked} onChange={(e) => onToggle(id, e.target.checked)} />
        <span>{label}{sub && <small>{sub}</small>}</span>
      </label>
      <span className="price">{money(cost)} ea</span>
      {checked ? <Qty value={qty} max={max} label={label} onChange={(n) => onQty(id, n)} /> : <span />}
    </div>
  );
}

// The Zelle QR image. If it fails to load (slow or dropped connection), it tries
// once more, and if that fails too it shows a reload link instead of a broken image.
function ZelleQR({ src, width }) {
  const [tries, setTries] = useState(0);
  if (tries > 1) {
    return <p className="qr-failed">The QR code didn't load. <a href="" onClick={(e) => { e.preventDefault(); setTries(0); }}>Try again</a></p>;
  }
  return (
    <img key={tries} src={tries ? `${src}?retry=${Date.now()}` : src} alt="Zelle QR code for ProjectNEMO's gift drive"
      width={width} onError={() => setTries((t) => t + 1)} />
  );
}

export default function GetInvolved() {
  const site = useSite();
  const { S, categories, supplies, allItems, stillNeed, unitWord, refreshProgress } = site;
  const [type, setType] = useState(null);
  const [f, setF] = useState(EMPTY);
  const [picks, setPicks] = useState({}); // item id -> qty
  const [openGroups, setOpenGroups] = useState(() => new Set());
  const [things, setThings] = useState({}); // money: thing id -> qty
  const [allocOrgs, setAllocOrgs] = useState([]);
  const [roles, setRoles] = useState([]);
  const [shifts, setShifts] = useState([]);
  const [invalid, setInvalid] = useState(new Set());
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(null);
  // Back from a Stripe card payment (?paid=card)
  const [paidCard, setPaidCard] = useState(() => new URLSearchParams(window.location.search).get("paid") === "card");
  useEffect(() => {
    if (!paidCard) return;
    window.history.replaceState(null, "", window.location.pathname + window.location.hash);
    setTimeout(() => document.getElementById("help")?.scrollIntoView({ block: "start" }), 60);
  }, []);
  const errRef = useRef(null);
  const formRef = useRef(null);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e && e.target ? (e.target.type === "checkbox" ? e.target.checked : e.target.value) : e }));
  const bad = (k) => (invalid.has(k) ? { "aria-invalid": "true" } : {});

  // Links to /#support-nemo open the ProjectNEMO donation option.
  useEffect(() => {
    const open = () => {
      if (window.location.hash === "#sponsor") {
        setType("money");
        setDone(null);
        setF((s) => ({ ...s, sponsor: true }));
        setTimeout(() => document.getElementById("help")?.scrollIntoView({ block: "start" }), 60);
        return;
      }
      if (window.location.hash !== "#support-nemo") return;
      setType("nemo");
      setDone(null);
      setTimeout(() => document.getElementById("help")?.scrollIntoView({ block: "start" }), 60);
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);

  // "I'll buy a package" / "Pledge" buttons elsewhere on the page
  useEffect(() => {
    const onPledge = (e) => {
      const d = e.detail || {};
      setType("items");
      setDone(null);
      if (d.addPackage) {
        const c = categories.find((x) => x.id === d.addPackage);
        if (c) setPicks((p) => { const n = { ...p }; c.items.forEach((i) => (n[i.id] = (n[i.id] || 0) + 1)); return n; });
        setOpenGroups((s) => new Set(s).add(d.addPackage));
      }
      if (d.addItem && allItems[d.addItem]) {
        setPicks((p) => ({ ...p, [d.addItem]: (p[d.addItem] || 0) + 1 }));
        const g = [...categories, ...supplies].find((x) => x.items.some((i) => i.id === d.addItem));
        if (g) setOpenGroups((s) => new Set(s).add(g.id));
      }
      if (d.openList) setOpenGroups((s) => new Set(s).add(d.openList));
    };
    window.addEventListener("giftdrive:pledge", onPledge);
    return () => window.removeEventListener("giftdrive:pledge", onPledge);
  }, [categories, supplies, allItems]);

  // ---------- items ----------
  const picked = Object.entries(picks).filter(([, q]) => q > 0).map(([id, qty]) => ({ ...allItems[id], id, qty })).filter((x) => x.name);
  const itemTotal = picked.reduce((s, x) => s + x.qty * x.cost, 0);
  const itemCount = picked.reduce((s, x) => s + x.qty, 0);
  const togglePick = (id, on) => setPicks((p) => { const n = { ...p }; if (on) n[id] = n[id] || 1; else delete n[id]; return n; });
  const qtyPick = (id, q) => setPicks((p) => ({ ...p, [id]: q }));
  const addPackage = (c) => { setPicks((p) => { const n = { ...p }; c.items.forEach((i) => (n[i.id] = (n[i.id] || 0) + 1)); return n; }); setOpenGroups((s) => new Set(s).add(c.id)); };
  const toggleGroup = (id, open) => setOpenGroups((s) => { const n = new Set(s); open ? n.add(id) : n.delete(id); return n; });
  const needLabel = (id) => { const l = stillNeed(id); return l ? `Still need ${l}` : "Covered, extras welcome"; };

  // ---------- money ----------
  const amount = Math.max(0, parseFloat(f.amount) || 0);
  const sponsorMin = S.sponsorMin || 250;
  const sponsorBox = (value) => (
    <div className="sponsor-box">
      <label className="check"><input type="checkbox" checked={f.sponsor} onChange={set("sponsor")} /> <span><strong>Feature my business as a sponsor.</strong> Give {money0(sponsorMin)} or more and we'll show your logo and a link to your website on this site, and thank you on social media.</span></label>
      {f.sponsor && (
        <div className="sub-fs">
          {!f.organization.trim() && <p className="hint">Add your business name in "Organization / company" above.</p>}
          <label>Business website *<input name="bizSite" value={f.bizSite} onChange={set("bizSite")} placeholder="yourbusiness.com" inputMode="url" autoComplete="url" {...bad("bizSite")} /></label>
          {value < sponsorMin
            ? <p className="hint">Your gift is {money0(value)} so far. Sponsor features start at {money0(sponsorMin)}.</p>
            : <p className="hint">You qualify! After you submit, email your logo (PNG or JPG) to <a href="mailto:donations@projectnemo.org">donations@projectnemo.org</a>. We'll add you once your gift arrives.</p>}
        </div>
      )}
    </div>
  );
  const catalog = useMemo(() => {
    const t = {};
    categories.forEach((c) => (t["pkg-" + c.id] = { label: c.kind === "person" ? `${c.name} care package` : c.name, cost: c.pkgCost }));
    supplies.forEach((g) => g.items.forEach((i) => (t[i.id] = { label: i.name, cost: i.cost })));
    return t;
  }, [categories, supplies]);
  // keep the ticked things within the amount (trims the most recently added first)
  const clampThings = (next, amt) => {
    const out = { ...next };
    const ids = Object.keys(out).filter((id) => out[id] > 0);
    let total = ids.reduce((s, id) => s + out[id] * catalog[id].cost, 0);
    for (let i = ids.length - 1; i >= 0 && total > amt + 0.001; i--) {
      const id = ids[i];
      const cost = catalog[id].cost;
      const keep = Math.max(0, out[id] - Math.ceil((total - amt - 0.001) / cost));
      total -= (out[id] - keep) * cost;
      if (keep) out[id] = keep; else delete out[id];
    }
    return out;
  };
  useEffect(() => { setThings((t) => clampThings(t, amount)); }, [amount]); // eslint-disable-line react-hooks/exhaustive-deps
  const chosen = Object.entries(things).filter(([, q]) => q > 0).map(([id, qty]) => ({ id, qty, ...catalog[id] })).filter((x) => x.label);
  const thingsTotal = chosen.reduce((s, x) => s + x.qty * x.cost, 0);
  const thingsLeft = Math.max(0, amount - thingsTotal);
  const toggleThing = (id, on) => setThings((t) => { const n = { ...t }; if (on) n[id] = 1; else delete n[id]; return clampThings(n, amount); });
  const qtyThing = (id, q) => setThings((t) => clampThings({ ...t, [id]: q }, amount));
  const canBuy = useMemo(() => {
    if (!amount) return [];
    const opts = categories.map((c) => ({ n: Math.floor(amount / c.pkgCost), c })).filter((o) => o.n >= 1)
      .map((o) => `${o.n} ${o.c.kind === "person" ? `${o.c.name} care ${unitWord(o.c, o.n)}` : o.c.name.replace(/bundle$/, unitWord(o.c, o.n))}`);
    ["ppl-socks", "wrap-paper", "sh-pads"].forEach((id) => {
      const it = allItems[id];
      const n = it && Math.floor(amount / it.cost);
      if (n >= 1) opts.push(`${n} × ${it.name.toLowerCase()}`);
    });
    return opts;
  }, [amount, categories, allItems, unitWord]);
  const setAlloc = (k, on) => setF((s) => {
    const n = { ...s, [k]: on };
    if (k === "allocAnywhere" && on) { n.allocByOrg = false; n.allocByThings = false; }
    if ((k === "allocByOrg" || k === "allocByThings") && on) n.allocAnywhere = false;
    if (!n.allocByOrg && !n.allocByThings) n.allocAnywhere = true;
    return n;
  });

  // ---------- volunteer ----------
  const toggleRole = (id, on) => {
    setRoles((r) => (on ? [...r, id] : r.filter((x) => x !== id)));
    if (!on) setShifts((s) => s.filter((x) => x.role !== id));
  };
  const toggleShift = (role, value, on) => setShifts((s) => (on ? [...s, { role, value }] : s.filter((x) => x.value !== value)));

  // ---------- submit ----------
  const fail = (msg, fields = []) => {
    setInvalid(new Set(fields));
    setError(msg);
    setTimeout(() => errRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 30);
  };
  async function submit(e) {
    e.preventDefault();
    setError("");
    const req = ["firstName", "lastName", "email", "phone"];
    if (type === "items") {
      req.push("handoff", "wrap", "itemPromise");
      if (f.handoff === "dropoff") req.push("dropoffSlot");
      if (f.handoff === "pickup") req.push("pickupStreet", "pickupCity", "pickupZip", "pickupTimes", "pickupInPinellas", "pickupContact");
    }
    if (type === "money" || type === "nemo") req.push("amount");
    if (type === "volunteer") req.push("timeOffered", "showPromise");
    const missing = req.filter((k) => (typeof f[k] === "boolean" ? !f[k] : !String(f[k]).trim()));
    if (f.email && !EMAIL_RE.test(f.email.trim())) missing.push("email");
    if (missing.length) {
      fail("Please fill in the required fields marked with *.", missing);
      formRef.current?.querySelector(`[name="${missing[0]}"]`)?.focus();
      return;
    }
    if (f.website) return; // spam bot
    setInvalid(new Set());

    const isNemo = type === "nemo";
    const data = {
      type: isNemo ? "money" : type,
      firstName: f.firstName.trim(), lastName: f.lastName.trim(), email: f.email.trim(), phone: f.phone.trim(),
      organization: f.organization.trim(), contactPref: f.contactPref, notes: f.notes.trim(),
      newsletter: f.newsletter ? "Yes" : "No",
    };
    // Business sponsors: name, website and a minimum gift
    const sponsorCheck = (value) => {
      if (!f.sponsor) return true;
      if (!f.organization.trim()) { fail("Please add your business name above to be featured as a sponsor.", ["organization"]); return false; }
      if (!/^(https?:\/\/)?[^\s.]+\.[^\s]{2,}$/i.test(f.bizSite.trim())) { fail("Please add your business website so we can link to it.", ["bizSite"]); return false; }
      if (value < sponsorMin) { fail(`Sponsor features start at ${money0(sponsorMin)}. Add a little more, or untick "Feature my business".`); return false; }
      data.sponsor = "Yes";
      data.bizSite = /^https?:\/\//i.test(f.bizSite.trim()) ? f.bizSite.trim() : "https://" + f.bizSite.trim();
      return true;
    };
    if (type === "items") {
      if (!picked.length) return fail("Tick at least one item you'll buy.");
      const pickup = f.handoff === "pickup";
      if (!pickup && f.dropoffSlot === "other" && !f.dropoffOther.trim()) return fail("Please tell us what drop-off time works for you.", ["dropoffOther"]);
      data.items = picked.map((x) => ({ id: x.id, qty: x.qty }));
      data.shopping = picked.map((x) => ({ qty: x.qty, name: x.name, brand: x.brand || "", stores: x.stores || [], shops: x.shops || [] }));
      data.itemsSummary = picked.map((x) => `${x.qty} × ${x.name} (${x.cat})`).join("\n");
      data.itemCount = itemCount;
      data.estimatedCost = +itemTotal.toFixed(2);
      data.dropoff = pickup
        ? `PICKUP: ${f.pickupStreet.trim()}, ${f.pickupCity.trim()} ${f.pickupZip.trim()} · Best times: ${f.pickupTimes.trim()} · OK to contact`
        : f.dropoffSlot === "other" ? "Requested time: " + f.dropoffOther.trim() : f.dropoffSlot;
      data.wrap = f.wrap;
      if (!sponsorCheck(itemTotal)) return;
      data.thankPublicly = f.thankPublicly || f.sponsor ? "Yes" : "No";
    } else if (isNemo) {
      if (!(amount > 0)) return fail("Please enter an amount.", ["amount"]);
      data.amount = amount;
      data.nemo = true;
      data.allocation = "ProjectNEMO: future projects and initiatives" + (f.monthly ? " (MONTHLY)" : "");
      data.allocItems = [];
      if (f.paidAlready) {
        data.paidAlready = "Yes";
        data.notes = ("[Says they already paid (Zelle or card)] " + data.notes).trim();
      }
      data.thankPublicly = f.thankPublicly ? "Yes" : "No";
    } else if (type === "money") {
      if (!(amount > 0)) return fail("Please enter an amount.", ["amount"]);
      if (f.allocByOrg && !allocOrgs.length) return fail('Pick at least one organization, or untick "A specific organization".');
      if (f.allocByThings && !chosen.length) return fail('Tick at least one thing, or untick "Specific things".');
      const parts = [];
      if (f.allocByOrg && allocOrgs.length) parts.push("Organizations: " + allocOrgs.join(", "));
      const things2 = f.allocByThings ? chosen : [];
      if (things2.length) parts.push("Things: " + things2.map((x) => `${x.qty} × ${x.label}`).join(", ") + (thingsLeft >= 0.01 ? `; remaining ${money(thingsLeft)} wherever needed most` : ""));
      data.amount = amount;
      if (f.paidAlready) {
        data.paidAlready = "Yes";
        data.notes = ("[Says they already paid (Zelle or card)] " + data.notes).trim();
      }
      data.allocation = parts.join(" | ") || "Wherever needed most";
      data.allocItems = things2.map((x) => ({ qty: x.qty, label: x.label, cost: x.cost }));
      if (!sponsorCheck(amount)) return;
      data.thankPublicly = f.thankPublicly || f.sponsor ? "Yes" : "No";
    } else if (type === "volunteer") {
      if (!roles.length) return fail("Choose wrapping, delivering or both.");
      for (const r of roles) {
        if (!shifts.some((s) => s.role === r)) return fail(`Pick at least one shift for "${S.volunteerRoles.find((x) => x.id === r).label}".`);
      }
      data.roles = roles.map((r) => S.volunteerRoles.find((x) => x.id === r).label).join(", ");
      data.shifts = shifts.map((s) => s.value).join("\n");
      data.canDrive = roles.includes("deliver") ? f.canDrive : "";
      data.groupSize = parseInt(f.groupSize) || 1;
      data.timeOffered = f.timeOffered;
      data.serviceHours = f.serviceHours ? "Yes" + (f.school.trim() ? " — " + f.school.trim() : "") : "No";
    }

    // Money: show the payment step right away and save in the background,
    // so nobody waits on the Sheet before they can pay.
    if (data.type === "money" && !data.paidAlready) {
      data.code = pledgeCode();
      const save = () => send(S.formEndpoint, data).then((out) => { refreshProgress(); return out; });
      setPaidCard(false);
      setDone({ data, emailed: false, saved: save(), retry: () => setDone((d) => (d ? { ...d, saved: save() } : d)) });
      setTimeout(() => document.getElementById("help")?.scrollIntoView({ behavior: "smooth", block: "start" }), 30);
      return;
    }

    setSending(true);
    try {
      const out = await send(S.formEndpoint, data);
      data.code = out.code || "";
      setDone({ data, emailed: out.receipt });
      refreshProgress();
      setTimeout(() => document.getElementById("help")?.scrollIntoView({ behavior: "smooth", block: "start" }), 30);
    } catch (err) {
      console.error(err);
      fail(err.message === "not-connected"
        ? "Sign-ups aren't connected yet. Please use our contact page."
        : "Something went wrong sending your response. Please try again, or use our contact page.");
    } finally {
      setSending(false);
    }
  }
  const reset = () => {
    setF(EMPTY); setPicks({}); setThings({}); setAllocOrgs([]); setRoles([]); setShifts([]);
    setOpenGroups(new Set()); setDone(null); setError(""); setInvalid(new Set());
  };

  const due = S.timeline.find((t) => /drop-off/i.test(t.label));
  const dueText = due ? fmtDate(due.date, { weekday: "long", month: "long", day: "numeric" }) : "the drop-off deadline";
  const choice = (value, icon, title, text) => (
    <label className="choice">
      <input type="radio" name="helpType" value={value} checked={type === value} onChange={() => { setType(value); setDone(null); setError(""); setInvalid(new Set()); }} />
      <span className="choice-body"><span className="choice-icon"><Icon name={icon} /></span><strong>{title}</strong><small>{text}</small></span>
    </label>
  );

  return (
    <section id="help" className="section">
      <div className="wrap narrow">
        <p className="section-label">Every effort helps</p>
        <h2>Get Involved</h2>
        <p className="section-lead">Choose how you'd like to help. We'll follow up by email with the details.</p>
        <div className="choices" role="radiogroup" aria-label="How would you like to help?">
          {choice("items", "gift", "Donate items", "Buy items from the list and drop them off, or request a pickup.")}
          {choice("money", "money", "Donate money", "Tell us how much, then pay by Zelle or card right after. We shop in bulk where you want it to go.")}
          {choice("volunteer", "volunteer", "Volunteer", "Wrap gifts, deliver them, or both. Service hours available.")}
          <div className="choice-wide">{choice("nemo", "heart", "Support ProjectNEMO", "Help keep ProjectNEMO going and fund future projects. 100% goes to NEMO projects and initiatives, never wages.")}</div>
        </div>

        {paidCard && !done && !type && (
          <div className="card thanks" role="status">
            <div className="thanks-icon"><Icon name="check" /></div>
            <h3 className="h3">Thank you!</h3>
            <p>Your card payment went through, and Stripe has emailed your receipt. Thank you for helping wrap up the holidays for people and animals in need.</p>
            <button type="button" className="btn btn-ghost" onClick={() => setPaidCard(false)}>Done</button>
          </div>
        )}
        {done ? <Thanks {...done} onAgain={reset} onNemo={() => { reset(); setType("nemo"); }} /> : type && (
          <form ref={formRef} className="card" noValidate onSubmit={submit}>
            <fieldset>
              <legend>Your details</legend>
              <div className="grid2">
                <label>First name *<input name="firstName" value={f.firstName} onChange={set("firstName")} autoComplete="given-name" {...bad("firstName")} /></label>
                <label>Last name *<input name="lastName" value={f.lastName} onChange={set("lastName")} autoComplete="family-name" {...bad("lastName")} /></label>
                <label>Email *<input name="email" type="email" value={f.email} onChange={set("email")} autoComplete="email" {...bad("email")} /></label>
                <label>Phone *<input name="phone" type="tel" value={f.phone} onChange={set("phone")} autoComplete="tel" {...bad("phone")} /></label>
              </div>
              <label>Organization / company <span className="muted">(optional)</span><input name="organization" value={f.organization} onChange={set("organization")} autoComplete="organization" /></label>
              <label>Best way to reach you
                <select name="contactPref" value={f.contactPref} onChange={set("contactPref")}>
                  <option>Email</option><option>Text</option><option>Phone call</option>
                </select>
              </label>
            </fieldset>

            {type === "items" && (
              <fieldset>
                <legend>Items you'll buy</legend>
                <p className="muted">Tick the items you'll buy and change the number if you're getting more than one. "+1 package" ticks a complete set. After you sign up, we'll email you a shopping list with suggested brands and links to buy online or nearby.</p>
                <div className="picker">
                  {categories.map((c) => (
                    <details key={c.id} className="picker-cat" open={openGroups.has(c.id)} onToggle={(e) => toggleGroup(c.id, e.currentTarget.open)}>
                      <summary>
                        <span className="pc-title"><Icon name={c.icon} /><span><span className="pc-name">{c.name}</span><span className="pc-price">{money(c.pkgCost)} per {unitWord(c, 1)}</span></span></span>
                        <button type="button" className="add-pkg" onClick={(e) => { e.preventDefault(); addPackage(c); }}>+1 {unitWord(c, 1)}</button>
                      </summary>
                      <div className="picker-body">
                        {c.items.map((i) => <PickRow key={i.id} id={i.id} label={i.name} sub={needLabel(i.id)} cost={i.cost} qty={picks[i.id] || 0} onToggle={togglePick} onQty={qtyPick} />)}
                      </div>
                    </details>
                  ))}
                  {supplies.map((g) => (
                    <details key={g.id} className="picker-cat" open={openGroups.has(g.id)} onToggle={(e) => toggleGroup(g.id, e.currentTarget.open)}>
                      <summary><span className="pc-title"><Icon name={g.icon} /><span className="pc-name">{g.name}</span></span></summary>
                      <div className="picker-body">
                        {g.items.map((i) => <PickRow key={i.id} id={i.id} label={i.name} sub={needLabel(i.id)} cost={i.cost} qty={picks[i.id] || 0} onToggle={togglePick} onQty={qtyPick} />)}
                      </div>
                    </details>
                  ))}
                </div>
                <div className="pledge-total">Your estimated total: <strong>{money(itemTotal)}</strong> · {itemCount} {plural(itemCount, "item")}</div>
                {picked.length > 0 && (
                  <ul className="picked-list" aria-label="Items you've ticked">
                    {picked.map((x) => (
                      <li key={x.id}>{x.qty} × {x.name} <button type="button" className="link-btn" aria-label={`Remove ${x.name}`} onClick={() => togglePick(x.id, false)}>Remove</button></li>
                    ))}
                  </ul>
                )}

                <p className="tip">Giving several items? Please keep them all together in one box or bag with your name on it.</p>
                <p className="tip tip-warn"><strong>Ordering online?</strong> Double-check the delivery date so everything arrives before your drop-off or pickup (items are due by {dueText}).</p>
                <p className="tip tip-warn">Live more than 50 miles outside Pinellas County? Please drop your items off yourself, or donate money or your time instead. We can't pick items up, pay for shipping or delivery, or count on shipped packages arriving on time and undamaged. <a href="/shopping.html#shop">Where to shop</a></p>

                <p className="field-label" id="handoff-label">How will the items get to us? *</p>
                <div className="radio-stack" role="radiogroup" aria-labelledby="handoff-label">
                  <label className="check"><input type="radio" name="handoff" value="dropoff" checked={f.handoff === "dropoff"} onChange={set("handoff")} {...bad("handoff")} /> I'll drop them off</label>
                  <label className="check"><input type="radio" name="handoff" value="pickup" checked={f.handoff === "pickup"} onChange={set("handoff")} /> Please pick them up from me (Pinellas County only)</label>
                </div>
                {f.handoff === "dropoff" && (
                  <div className="sub-fs">
                    <label>Drop-off window *
                      <span className="hint">We'll email you the drop-off address. If none of these work, request another time.</span>
                      <select name="dropoffSlot" value={f.dropoffSlot} onChange={set("dropoffSlot")} {...bad("dropoffSlot")}>
                        <option value="">Choose a time…</option>
                        {S.dropoffSlots.map((s) => <option key={s}>{s}</option>)}
                        <option value="other">None of these work: request another time</option>
                      </select>
                    </label>
                    {f.dropoffSlot === "other" && (
                      <label>What time works for you? *<input name="dropoffOther" value={f.dropoffOther} onChange={set("dropoffOther")} placeholder="e.g. Wed Dec 9 after 6pm" {...bad("dropoffOther")} /></label>
                    )}
                  </div>
                )}
                {f.handoff === "pickup" && (
                  <div className="sub-fs">
                    <p className="hint">We only pick up within Pinellas County. Outside it, please choose a drop-off time instead.</p>
                    <label>Street address *<input name="pickupStreet" value={f.pickupStreet} onChange={set("pickupStreet")} autoComplete="street-address" {...bad("pickupStreet")} /></label>
                    <div className="grid3">
                      <label>City *<input name="pickupCity" value={f.pickupCity} onChange={set("pickupCity")} autoComplete="address-level2" {...bad("pickupCity")} /></label>
                      <label>ZIP *<input name="pickupZip" value={f.pickupZip} onChange={set("pickupZip")} inputMode="numeric" autoComplete="postal-code" {...bad("pickupZip")} /></label>
                      <label>Best days &amp; times *<input name="pickupTimes" value={f.pickupTimes} onChange={set("pickupTimes")} placeholder="e.g. weekday evenings, Sat morning" {...bad("pickupTimes")} /></label>
                    </div>
                    <label className="check"><input type="checkbox" name="pickupInPinellas" checked={f.pickupInPinellas} onChange={set("pickupInPinellas")} {...bad("pickupInPinellas")} /> This address is in Pinellas County. *</label>
                    <label className="check"><input type="checkbox" name="pickupContact" checked={f.pickupContact} onChange={set("pickupContact")} {...bad("pickupContact")} /> I agree to be contacted by phone, text or email to set up a pickup time that works for me. *</label>
                    <p className="hint">Your address is only used to arrange this pickup and is never shared.</p>
                  </div>
                )}

                <div className="radio-row" role="radiogroup" aria-label="Would you like to wrap them?">
                  <span>Would you like to wrap them? *</span>
                  <label><input type="radio" name="wrap" value="I'll wrap them" checked={f.wrap === "I'll wrap them"} onChange={set("wrap")} {...bad("wrap")} /> Yes, I'll wrap them</label>
                  <label><input type="radio" name="wrap" value="Please wrap them for me" checked={f.wrap === "Please wrap them for me"} onChange={set("wrap")} /> No, please wrap them for me</label>
                </div>
                {f.wrap === "I'll wrap them" && <p className="hint">Thank you. Please don't write on the wrapping. Put a sticky note on each gift saying what's inside and which package it's for (for example "Kids 4–8 · crayons").</p>}

                <div className="promise">
                  <strong>Your pledge is a promise.</strong>
                  <p>As soon as you pledge, we count those items as covered and stop asking other people for them. If they never arrive, a child, family or animal may go without.</p>
                  <label className="check"><input type="checkbox" name="itemPromise" checked={f.itemPromise} onChange={set("itemPromise")} {...bad("itemPromise")} /> I promise to buy everything I've pledged and get it to you as arranged. If anything changes, I'll tell you right away (at least 3 days before my drop-off or pickup) so someone else can cover it. *</label>
                </div>
                {sponsorBox(itemTotal)}
                <label className="check"><input type="checkbox" checked={f.thankPublicly} onChange={set("thankPublicly")} /> You can thank me by name (for example on social media or our thank-you list).</label>
              </fieldset>
            )}

            {(type === "money" || type === "nemo") && (
              <fieldset>
                <legend>{type === "nemo" ? "Your gift to ProjectNEMO" : "Your donation"}</legend>
                {type === "nemo" && (
                  <div className="nemo-box">
                    <p><strong>This gift supports ProjectNEMO itself, not the holiday drive.</strong> It helps keep NEMO running and pays for future projects and initiatives.</p>
                    <p><strong>100% goes to NEMO projects and initiatives.</strong> None of it pays wages or salaries.</p>
                    <p className="muted">Want to give to the holiday drive instead? Choose <em>Donate money</em> above.</p>
                  </div>
                )}
                <p className="hint tax-note">{S.taxNote}</p>
                <div className="amounts">
                  {[15, 30, 50, 100, 250].map((a) => (
                    <button key={a} type="button" className="amount-btn" aria-pressed={amount === a} onClick={() => setF((s) => ({ ...s, amount: String(a) }))}>${a}</button>
                  ))}
                </div>
                <label>Amount (USD) *<input name="amount" type="number" min="1" step="1" inputMode="numeric" value={f.amount} onChange={set("amount")} {...bad("amount")} /></label>
                {type === "nemo" && (<>
                  <label className="check"><input type="checkbox" checked={f.monthly} onChange={set("monthly")} /> <span><strong>Make it monthly.</strong> Become a NEMO Guardian: a steady monthly gift helps NEMO plan projects all year.</span></label>
                  {f.monthly && <p className="hint">In your bank's app, set up Zelle to send this amount every month (look for "Repeat" or "Recurring"). You can stop anytime. Tick "You can thank me by name" below to join the NEMO Guardians on our thank-you list.</p>}
                </>)}
                {type === "money" && canBuy.length > 0 && (
                  <div className="can-buy">
                    <strong>{money0(amount)} can buy any one of these:</strong>
                    <ul>{canBuy.map((o) => <li key={o}>{o}</li>)}</ul>
                    <span className="muted">…or a mix. Tick "Specific things" below to choose exactly.</span>
                  </div>
                )}
                {type === "money" && (<>
                <p className="field-label">Where should it go?</p>
                <label className="check"><input type="checkbox" checked={f.allocAnywhere} onChange={(e) => setAlloc("allocAnywhere", e.target.checked)} /> Wherever it's needed most</label>
                <label className="check"><input type="checkbox" checked={f.allocByOrg} onChange={(e) => setAlloc("allocByOrg", e.target.checked)} /> A specific organization</label>
                {f.allocByOrg && (
                  <div className="alloc alloc-sub">
                    {S.orgs.map((o) => (
                      <label key={o.id} className="check"><input type="checkbox" checked={allocOrgs.includes(o.name)} onChange={(e) => setAllocOrgs((a) => (e.target.checked ? [...a, o.name] : a.filter((x) => x !== o.name)))} /> {o.name}</label>
                    ))}
                  </div>
                )}
                <label className="check"><input type="checkbox" checked={f.allocByThings} onChange={(e) => setAlloc("allocByThings", e.target.checked)} /> Specific things</label>
                {f.allocByThings && (
                  <div className="alloc-sub">
                    <p className="hint alloc-budget">{!amount ? "Enter an amount first." : <>
                      <strong>{money(thingsTotal)}</strong> of {money(amount)} chosen · <strong>{money(thingsLeft)}</strong> left
                      {thingsTotal > 0 && thingsLeft >= 0.01 ? " (goes wherever it's needed most)" : ""}. Items that cost more than what's left are grayed out.</>}</p>
                    <details className="picker-cat" open>
                      <summary><span className="with-icon"><Icon name="gift" /> Care packages &amp; shelter bundles</span></summary>
                      <div className="picker-body">
                        {categories.map((c) => {
                          const id = "pkg-" + c.id, q = things[id] || 0;
                          return <PickRow key={id} id={id} label={catalog[id].label} cost={c.pkgCost} qty={q} onToggle={toggleThing} onQty={qtyThing}
                            disabled={!q && c.pkgCost > thingsLeft + 0.001} max={q + Math.floor((thingsLeft + 0.001) / c.pkgCost)} />;
                        })}
                      </div>
                    </details>
                    {supplies.map((g) => (
                      <details key={g.id} className="picker-cat">
                        <summary><span className="pc-title"><Icon name={g.icon} /><span className="pc-name">{g.name}</span></span></summary>
                        <div className="picker-body">
                          {g.items.map((i) => {
                            const q = things[i.id] || 0;
                            return <PickRow key={i.id} id={i.id} label={i.name} cost={i.cost} qty={q} onToggle={toggleThing} onQty={qtyThing}
                              disabled={!q && i.cost > thingsLeft + 0.001} max={q + Math.floor((thingsLeft + 0.001) / i.cost)} />;
                          })}
                        </div>
                      </details>
                    ))}
                  </div>
                )}
                </>)}
                {type === "money" && sponsorBox(amount)}
                <label className="check"><input type="checkbox" checked={f.thankPublicly} onChange={set("thankPublicly")} /> You can thank me by name (for example on social media or our thank-you list).</label>
              </fieldset>
            )}

            {type === "volunteer" && (
              <fieldset>
                <legend>Volunteer sign-up</legend>
                <p className="muted">Shifts are about 1–2 hours, and you're welcome to stay longer. We'll email the location and details after you sign up.</p>
                <p className="field-label">What would you like to do? *</p>
                {S.volunteerRoles.map((r) => (
                  <div className="role" key={r.id}>
                    <label className="check"><input type="checkbox" checked={roles.includes(r.id)} onChange={(e) => toggleRole(r.id, e.target.checked)} /> <span className="with-icon"><strong>{r.label}</strong></span></label>
                    {roles.includes(r.id) && (
                      <div className="role-details">
                        <p className="muted">{r.detail}</p>
                        <p className="field-label">Which shifts? *</p>
                        <div className="alloc">
                          {S.volunteerShifts.filter((s) => s.role === r.id).map((s) => {
                            const value = s.label + " — " + s.when;
                            return (
                              <label key={s.id} className="check">
                                <input type="checkbox" checked={shifts.some((x) => x.value === value)} onChange={(e) => toggleShift(r.id, value, e.target.checked)} />
                                <span><strong>{s.label}</strong><br /><span className="muted">{s.when}</span></span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
                <div className="grid2">
                  {roles.includes("deliver") && (
                    <label>Can you drive for deliveries?
                      <select name="canDrive" value={f.canDrive} onChange={set("canDrive")}>
                        <option value="">Choose…</option>
                        <option>Yes, I can drive</option>
                        <option>Yes, and I have a truck/SUV</option>
                        <option>No, I'll ride along</option>
                      </select>
                    </label>
                  )}
                  <label>How many people (including you)?<input name="groupSize" type="number" min="1" value={f.groupSize} onChange={set("groupSize")} /></label>
                  <label>How much time would you like to give? *
                    <select name="timeOffered" value={f.timeOffered} onChange={set("timeOffered")} {...bad("timeOffered")}>
                      <option value="">Choose…</option>
                      <option>About 1 hour</option><option>1–2 hours</option><option>2–4 hours</option><option>Half a day or more</option><option>As much as you need</option>
                    </select>
                  </label>
                </div>
                <div className="service-hours">
                  <div className="sh-head">
                    <span className="sh-icon"><Icon name="check" /></span>
                    <div><strong>Service hours available</strong><p>{S.serviceHoursNote}</p></div>
                  </div>
                  <label className="check"><input type="checkbox" checked={f.serviceHours} onChange={set("serviceHours")} /> I'd like my service hours verified</label>
                  {f.serviceHours && <label>School, club or program <span className="muted">(and any form we need to sign)</span><input name="school" value={f.school} onChange={set("school")} /></label>}
                </div>
                <label className="check"><input type="checkbox" name="showPromise" checked={f.showPromise} onChange={set("showPromise")} {...bad("showPromise")} /> I promise to show up for the shifts I picked, or let you know at least 48 hours ahead if I can't. *</label>
              </fieldset>
            )}

            <fieldset>
              <label>Anything else we should know? <textarea name="notes" rows="3" value={f.notes} onChange={set("notes")} /></label>
              <label className="check"><input type="checkbox" checked={f.newsletter} onChange={set("newsletter")} /> Send me the ProjectNEMO newsletter (updates and new ways to help, no spam).</label>
              <label className="hp" aria-hidden="true">Leave this empty<input name="website" tabIndex="-1" autoComplete="off" value={f.website} onChange={set("website")} /></label>
            </fieldset>

            {error && <p ref={errRef} className="form-error" role="alert">{error}</p>}
            <button type="submit" className="btn btn-block" disabled={sending}>
              {sending ? "Sending…" : type === "items" ? "Pledge these items" : type === "money" ? (f.paidAlready ? "Send my receipt details" : "Donate: show me how to pay") : type === "nemo" ? (f.paidAlready ? "Send my receipt details" : "Give to ProjectNEMO: show me how to pay") : "Sign me up"}
            </button>
            <p className="hint privacy-note">We never share or sell your details, and we never publish donors' names without asking. <a href="/privacy.html">Privacy</a></p>
          </form>
        )}

        {/* phone: keep the running total in view while picking items */}
        {type === "items" && !done && itemCount > 0 && (
          <div className="pledge-bar" role="status">
            <span><strong>{itemCount}</strong> {plural(itemCount, "item")} · <strong>{money(itemTotal)}</strong></span>
            <button type="button" className="btn btn-small" onClick={() => document.getElementById("handoff-label")?.scrollIntoView({ behavior: "smooth", block: "center" })}>Next: drop-off</button>
          </div>
        )}
      </div>
    </section>
  );
}

// Pledge codes look like GD-7KQ2 (no 0/O or 1/I). The Sheet keeps this one unless it's taken.
function pledgeCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const pick = () => chars[(crypto.getRandomValues?.(new Uint32Array(1))[0] ?? Math.floor(Math.random() * 1e9)) % chars.length];
  return "GD-" + pick() + pick() + pick() + pick();
}

// Smallest total (in cents) that leaves `cents` after Stripe's 2.9% + 30c. Keep in sync with coverFee in Code.gs.
const coverFee = (cents) => Math.ceil((cents + 30) / (1 - 0.029));

// Stripe Payment Links can be pre-filled with the donor's email, and the pledge code
// rides along as client_reference_id so the payment can be matched in Stripe.
function payUrl(link, { email, code } = {}) {
  if (!/^https:\/\/([a-z0-9-]+\.)*stripe\.com\//i.test(link)) return link;
  const u = new URL(link);
  if (email && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) u.searchParams.set("prefilled_email", email.trim());
  if (code && /^[A-Za-z0-9_-]{1,200}$/.test(code)) u.searchParams.set("client_reference_id", code);
  return u.toString();
}

function CopyButton({ text, label = "Copy" }) {
  const [ok, setOk] = useState(false);
  return (
    <button type="button" className="link-btn" onClick={() => navigator.clipboard?.writeText(text).then(() => { setOk(true); setTimeout(() => setOk(false), 1800); })}>
      {ok ? "Copied" : label}
    </button>
  );
}

function Thanks({ data: d, emailed, saved, retry, onAgain, onNemo }) {
  const { S } = useSite();
  const paying = d.type === "money" && !d.paidAlready;
  // The pledge saves in the background; keep the code the Sheet settles on.
  const [code, setCode] = useState(d.code);
  const [saveState, setSaveState] = useState(saved ? "saving" : "ok");
  useEffect(() => {
    if (!saved) return;
    let live = true;
    setSaveState("saving");
    saved.then((out) => { if (!live) return; if (out && out.code) setCode(out.code); setSaveState("ok"); },
               () => live && setSaveState("failed"));
    return () => { live = false; };
  }, [saved]);
  const copy = emailed ? ` We've emailed a copy to ${d.email}.` : "";
  const msg =
    d.type === "items"
      ? `We've got you down for ${d.itemCount} ${plural(d.itemCount, "item")} (about ${money(d.estimatedCost)}), ${d.dropoff.startsWith("PICKUP") ? "and we'll be in touch to arrange a pickup" : d.dropoff.startsWith("Requested") ? "and we'll confirm your requested drop-off time" : "dropping off " + d.dropoff}. ${d.wrap === "I'll wrap them" ? "Thanks for wrapping them. Remember: a sticky note on each gift, no writing on the wrapping." : "We'll wrap them for you."} Please keep everything together in one box or bag with your name on it.${copy || ` We'll email ${d.email} with the details.`}`
      : d.nemo
      ? d.paidAlready
        ? `Thank you for your ${money(d.amount)} gift to ProjectNEMO. We'll match it to your payment. Paid by card? Stripe has already emailed your receipt. Paid by Zelle? We'll email your receipt to ${d.email} once it shows up in our account.`
        : `Your ${money(d.amount)} gift to ProjectNEMO is ready. Last step: choose how you'd like to pay.`
      : d.type === "money"
      ? d.paidAlready
        ? `Thank you for your ${money(d.amount)} gift (${d.allocation}). We'll match it to your payment. Paid by card? Stripe has already emailed your receipt. Paid by Zelle? We'll email your receipt to ${d.email} once it shows up in our account.`
        : `Your ${money(d.amount)} donation (${d.allocation}) is ready. Last step: choose how you'd like to pay.`
      : `You're signed up to ${d.roles.toLowerCase()}. We'll email ${d.email} with the location and details for: ${d.shifts.replace(/\n/g, "; ")}.${d.serviceHours.startsWith("Yes") ? " We'll verify your service hours on the day." : ""}`;
  const [showZelle, setShowZelle] = useState(false);
  const [cover, setCover] = useState(true);
  const [opening, setOpening] = useState(false);
  const [fallback, setFallback] = useState(false);
  const gift = Math.round(Number(d.amount || 0) * 100);
  const total = cover ? coverFee(gift) : gift;
  const amt = Number(d.amount || 0).toFixed(2);
  const note = encodeURIComponent(`Gift Drive ${code || ""}`.trim());
  async function payByCard() {
    setOpening(true);
    // Let the pledge finish saving first (but don't wait forever).
    if (saved) await Promise.race([saved.catch(() => {}), new Promise((r) => setTimeout(r, 8000))]);
    const out = await startCheckout(S.formEndpoint, { amount: amt, cover, code, email: d.email });
    if (out && out.ok && /^https:\/\/checkout\.stripe\.com\//.test(out.url || "")) {
      window.location.href = out.url;
      return;
    }
    setOpening(false);
    setFallback(true);
  }
  return (
    <div className="card thanks" role="status">
      <div className="thanks-icon"><Icon name="check" /></div>
      <h3 className="h3">{paying ? "Almost there!" : "Thank you"}</h3>
      <p>{msg}</p>
      {d.type === "items" && (
        <div className="shop-list-wrap">
          <h4 className="h3">Your shopping list</h4>
          <ul className="shop-list">
            {d.shopping.map((it) => (
              <li key={it.name}>
                <strong>{it.qty} × {it.name}</strong>
                {it.brand && <span className="muted">Suggested: {it.brand}</span>}
                <span className="links">Online: {buyLinks(S, it).map((l, i) => <span key={l.name}>{i > 0 && " · "}<a href={l.url} target="_blank" rel="noopener noreferrer">{l.name}</a></span>)}</span>
                {it.stores?.length > 0 && <span className="links">Nearby: {it.stores.map((s, i) => <span key={s}>{i > 0 && " · "}<a href={mapsLink(s)} target="_blank" rel="noopener noreferrer">{s}</a></span>)}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
      {d.type === "money" && !d.paidAlready && (
        (S.venmo || S.paypalMe || S.paymentLink || S.zelle || S.zelleQR) ? (
          <div className="pay-box">
            {saveState === "failed" && (
              <p className="form-error" role="alert">We couldn't save your details. <button type="button" className="link-btn" onClick={retry}>Try again</button></p>
            )}
            {code && <p className="pledge-code">Your pledge code: <strong>{code}</strong> <CopyButton text={code} /></p>}
            <p className="pay-title">How would you like to pay?</p>
            <div className="pay-options">
              {(S.zelle || S.zelleQR) && (
                <div className="pay-option">
                  <button type="button" className="btn" aria-expanded={showZelle} onClick={() => setShowZelle((v) => !v)}>Pay with Zelle</button>
                  <p>No fees, so all of it goes to the drive. We'll email your receipt once it arrives.</p>
                </div>
              )}
              {S.paymentLink && (
                <div className="pay-option">
                  <button type="button" className="btn" onClick={payByCard} disabled={opening}>{opening ? "Opening checkout…" : `Pay ${money(total / 100)} by card`}</button>
                  <label className="check cover-fee"><input type="checkbox" checked={cover} onChange={(e) => setCover(e.target.checked)} /> Add {money((coverFee(gift) - gift) / 100)} to cover the card fee, so the drive gets the full {money0(gift / 100)}</label>
                  <p>Card, Apple Pay or Google Pay. Stripe emails your receipt right away.</p>
                  {fallback && (
                    <p className="hint">Our checkout didn't open. <a target="_blank" rel="noopener noreferrer" href={payUrl(S.paymentLink, { email: d.email, code })}>Use this card link instead</a> and enter <strong>{money(total / 100)}</strong>.</p>
                  )}
                </div>
              )}
              {S.venmo && (
                <div className="pay-option">
                  <a className="btn" target="_blank" rel="noopener noreferrer" href={`https://venmo.com/${encodeURIComponent(S.venmo)}?txn=pay&amount=${amt}&note=${note}`}>Pay with Venmo</a>
                  <p>Put {code || "your pledge code"} in the note.</p>
                </div>
              )}
              {S.paypalMe && (
                <div className="pay-option">
                  <a className="btn" target="_blank" rel="noopener noreferrer" href={`https://paypal.me/${encodeURIComponent(S.paypalMe)}/${amt}`}>Pay with PayPal</a>
                  <p>Put {code || "your pledge code"} in the note.</p>
                </div>
              )}
            </div>
            {showZelle && (
              <div className="zelle-qr">
                {S.zelleQR && <ZelleQR src={S.zelleQR} width="220" />}
                <p>Open your bank's app, choose Zelle{S.zelleQR ? " and scan this code" : ""}. Send <strong>{money(d.amount)}</strong> and put <strong>{code || "your email"}</strong> in the memo.</p>
                {S.zelle && <p>Or send to <strong>{S.zelle}</strong> <CopyButton text={S.zelle} /></p>}
              </div>
            )}
          </div>
        ) : <p className="muted">We'll email you how to send your donation.</p>
      )}
      {!d.nemo && onNemo && (
        <p className="nemo-ask">Want to help keep ProjectNEMO going too? <button type="button" className="link-btn" onClick={onNemo}>Support ProjectNEMO</button></p>
      )}
      <button type="button" className="btn btn-ghost" onClick={onAgain}>Submit another response</button>
    </div>
  );
}
