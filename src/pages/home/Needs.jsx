import { useMemo, useState } from "react";
import { useSite } from "../../data/SiteContext.jsx";
import { OrgPills, Section, ShopCell, StillNeeded } from "../../components/Bits.jsx";
import Icon from "../../components/Icon.jsx";
import { money, money0, num } from "../../lib/format.js";

// Ask the sign-up form to open with these items (see GetInvolved.jsx).
export const startPledge = (detail) => {
  window.dispatchEvent(new CustomEvent("giftdrive:pledge", { detail }));
  document.getElementById("help")?.scrollIntoView({ behavior: "smooth", block: "start" });
};

function ItemsTable({ items, qtyOf, footer }) {
  const { allItems } = useSite();
  return (
    <div className="table-wrap">
      <table className="items items-needs">
        <thead>
          <tr><th>Item</th><th className="num">Qty needed</th><th className="num">Cost each</th><th className="num">Total</th><th className="num">Still needed</th><th>Shop</th></tr>
        </thead>
        <tbody>
          {items.map((i) => (
            <tr key={i.id}>
              <td className="item-name">{i.name}{i.brand && <small className="brand-hint">{i.brand}</small>}</td>
              <td className="num" data-label="Need">{num(qtyOf(i))}</td>
              <td className="num" data-label="Each">{money(i.cost)}</td>
              <td className="num" data-label="Total">{money(i.cost * qtyOf(i))}</td>
              <StillNeeded id={i.id} need={qtyOf(i)} />
              <td className="shop-cell" data-label="Buy">{allItems[i.id] && <ShopCell item={allItems[i.id]} />}</td>
            </tr>
          ))}
        </tbody>
        {footer}
      </table>
    </div>
  );
}

function PackagePanel({ c }) {
  const { unitWord } = useSite();
  return (
    <div className="cat-panel" role="tabpanel">
      <div className="cat-head">
        <div>
          <h3 className="h3 with-icon"><Icon name={c.icon} /> {c.name}{c.kind === "person" ? " Package" : ""}</h3>
          <p className="muted" style={{ margin: 0 }}>{c.blurb}</p>
          {c.note && <p className="note">{c.note}</p>}
        </div>
        <div className="cat-meta">
          <span>{c.kind === "person" ? "Packages" : "Bundles"} needed: <b>{num(c.packages)}</b></span>
          <span>Cost each: <b>{money(c.pkgCost)}</b></span>
          <span>Subtotal: <b>{money(c.total)}</b></span>
        </div>
      </div>
      <details className="items-toggle">
        <summary>See all {c.items.length} items and where to buy them</summary>
        <ItemsTable items={c.items} qtyOf={() => c.packages}
          footer={<tfoot><tr><td>Total</td><td className="num">{num(c.packages * c.items.length)}</td><td className="num">{money(c.pkgCost)}</td><td className="num">{money(c.total)}</td><td /><td /></tr></tfoot>} />
      </details>
      <div className="panel-foot">
        <p className="goes">Goes to: <OrgPills goesTo={c.goesTo} /></p>
        <button type="button" className="btn btn-small" onClick={() => startPledge({ addPackage: c.id })}>
          I'll buy a {c.kind === "person" ? "package" : "bundle"} ({money(c.pkgCost)})
        </button>
      </div>
    </div>
  );
}

function ListPanel({ g, asCard }) {
  const { stillNeed } = useSite();
  const left = g.items.reduce((s, i) => s + stillNeed(i.id), 0);
  const body = (
    <>
      <ItemsTable items={g.items} qtyOf={(i) => i.qty} />
      <div className="panel-foot">
        <p className="goes">Goes to: <OrgPills goesTo={g.goesTo} /></p>
        <button type="button" className="btn btn-small" onClick={() => startPledge({ openList: g.id })}>Pledge items from this list</button>
      </div>
    </>
  );
  if (asCard) {
    return (
      <details className="supply-card">
        <summary className="supply-sum">
          <span className="with-icon"><strong><Icon name={g.icon} /> {g.name}</strong></span>
          <span className="supply-meta">{g.items.length} items · {left ? `${num(left)} still needed` : "all covered"} · {money0(g.total)}</span>
        </summary>
        <div className="cat-head"><div><p className="muted" style={{ margin: 0 }}>{g.blurb}</p>{g.note && <p className="note">{g.note}</p>}</div></div>
        {body}
      </details>
    );
  }
  return (
    <div className="cat-panel" role="tabpanel">
      <div className="cat-head">
        <div>
          <h3 className="h3 with-icon"><Icon name={g.icon} /> {g.name}</h3>
          <p className="muted" style={{ margin: 0 }}>{g.blurb}</p>
          {g.note && <p className="note">{g.note}</p>}
        </div>
        <div className="cat-meta">
          <span>Items: <b>{g.items.length}</b></span>
          <span>Still needed: <b>{left ? num(left) : "All covered"}</b></span>
          <span>Subtotal: <b>{money(g.total)}</b></span>
        </div>
      </div>
      <details className="items-toggle">
        <summary>See all {g.items.length} items and where to buy them</summary>
        {body}
      </details>
    </div>
  );
}

// Type to find any item across every package and wishlist.
function ItemSearch() {
  const { allItems, stillNeed } = useSite();
  const [q, setQ] = useState("");
  const hits = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (t.length < 2) return [];
    return Object.values(allItems).filter((i) => (i.name + " " + (i.brand || "") + " " + i.cat).toLowerCase().includes(t)).slice(0, 12);
  }, [q, allItems]);
  return (
    <div className="item-search">
      <label>
        <span className="sr-only">Search the list</span>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search the list: socks, blankets, puppy pads…" />
      </label>
      {q.trim().length >= 2 && (
        <ul className="search-hits">
          {hits.length === 0 && <li className="muted">Nothing matches "{q}". Try a shorter word.</li>}
          {hits.map((i) => (
            <li key={i.id}>
              <span><strong>{i.name}</strong> <span className="muted">· {i.cat}</span></span>
              <span className="hit-need">{stillNeed(i.id) ? `${num(stillNeed(i.id))} still needed` : "Covered"} · {money(i.cost)} each</span>
              <button type="button" className="link-btn" onClick={() => startPledge({ addItem: i.id })}>Pledge →</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function Needs() {
  const { people, animals, supplies, parts, listTotal, grandTotal, loading } = useSite();
  const animalLists = supplies.filter((g) => g.kind === "animals");
  const tabs = [...people, ...animals, ...animalLists];
  const [current, setCurrent] = useState(null);
  const sel = tabs.find((t) => t.id === current) || tabs[0];
  const tab = (c) => (
    <button key={c.id} type="button" className="cat-tab" role="tab" aria-selected={sel && c.id === sel.id} onClick={() => setCurrent(c.id)}>
      <Icon name={c.icon} /> {c.name}
    </button>
  );
  return (
    <Section id="needs" label="The list" title="What We Need"
      lead="Pick a package or a wishlist, then open it to see every item, how many are still needed and where to buy each one.">
      <ItemSearch />
      <div className="cat-tabs" role="tablist" aria-label="Packages and wishlists">
        <span className="tab-group">For people</span>
        {people.map(tab)}
        <span className="tab-group">For animals</span>
        {[...animals, ...animalLists].map(tab)}
      </div>
      {loading && !sel ? <p className="muted">Loading…</p> : sel && (sel.packages ? <PackagePanel c={sel} key={sel.id} /> : <ListPanel g={sel} key={sel.id} />)}

      <h3 className="h3 mt">Supply Wishlists</h3>
      <p className="muted">Items our partners asked for, taken from their own wishlists.</p>
      <div className="supply-lists">
        {[["people", "For people"], ["event", "For the wrapping event"]].map(([k, label]) => {
          const list = supplies.filter((g) => g.kind === k);
          return list.length ? (
            <div key={k} className="sup-block">
              <p className="tab-group sup-group">{label}</p>
              {list.map((g) => <ListPanel key={g.id} g={g} asCard />)}
            </div>
          ) : null;
        })}
      </div>

      <div className="grand">
        {parts.map((p) => <div key={p.key}><span>{p.label}</span><b>{money0(p.value)}</b></div>)}
        <div><span>Our goal (rounded up)</span><b>{money0(grandTotal)}</b></div>
      </div>
      <p className="fineprint"><a href="/the-math.html"><strong>See all the math and how many people it takes →</strong></a></p>
      <p className="fineprint"><strong>Where {money0(grandTotal)} comes from:</strong> everything on this page adds up to {money0(listTotal)} at estimated store prices: every care package and animal bundle, the wishlists our partners sent us, and supplies for the wrapping event. We've rounded our goal up to {money0(grandTotal)}, which would complete the wishlists of every organisation we're supporting, with a little room for price changes and tax. Every item you donate and every dollar you give counts toward it.</p>
    </Section>
  );
}
