import { useState } from "react";
import { useSite } from "../data/SiteContext.jsx";

// "What's inside" slips for volunteers to print, 4 per page.
export default function Packing() {
  const { S, categories } = useSite();
  const label = (c) => (c.kind === "person" ? `${c.name} care package` : c.name);
  const [on, setOn] = useState(null);
  const chosen = on || categories.filter((c) => c.kind === "person").map((c) => c.id);
  const toggle = (id, yes) => setOn(yes ? [...chosen, id] : chosen.filter((x) => x !== id));
  const slip = (c, n) => (
    <div className="slip" key={n}>
      <div className="brand"><img src="/images/apple-touch-icon.png" alt="" /> ProjectNEMO · {S.driveName}</div>
      <h2>{label(c)}</h2>
      <p className="for">Happy holidays</p>
      <strong>What's inside</strong>
      <ul>{c.items.map((i) => <li key={i.id}>{i.name}</li>)}</ul>
      <div className="foot">All items are new. Packed with care by ProjectNEMO volunteers.</div>
    </div>
  );
  return (
    <>
      <div className="controls">
        <p><a href="/">← Back to the gift drive</a></p>
        <h1>Packing lists</h1>
        <p>One slip goes inside each box so the recipient knows what's in it. Each page prints 4 copies of a slip. Pick the package types, then print as many pages as you need.</p>
        <div className="types">
          {categories.map((c) => (
            <label key={c.id}><input type="checkbox" checked={chosen.includes(c.id)} onChange={(e) => toggle(c.id, e.target.checked)} /> {label(c)}</label>
          ))}
        </div>
        <button type="button" onClick={() => window.print()}>Print</button>
      </div>
      <div>
        {categories.filter((c) => chosen.includes(c.id)).map((c) => (
          <section className="sheet" key={c.id}>{[0, 1, 2, 3].map((n) => slip(c, n))}</section>
        ))}
      </div>
    </>
  );
}
