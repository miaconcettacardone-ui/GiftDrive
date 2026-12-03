import { useState } from "react";
import { useSite } from "../data/SiteContext.jsx";
import { PageHero } from "../components/Layout.jsx";
import { Section } from "../components/Bits.jsx";
import { money, money0, num } from "../lib/format.js";

// Long label on wide screens, short label on phones.
const L = ({ long, short }) => <><span className="long">{long}</span><span className="short">{short}</span></>;

const AMOUNTS = [10, 25, 50, 100, 250, 500];
const DEFAULT_MIX = { 10: 120, 25: 100, 50: 60, 100: 38, 250: 6, 500: 2 };

export default function TheMath() {
  const d = useSite();
  const { S, parts, listTotal, grandTotal, raised, left, categories, supplies, pkgsDone } = d;
  const [mix, setMix] = useState(DEFAULT_MIX);
  const mixPeople = AMOUNTS.reduce((s, a) => s + (mix[a] || 0), 0);
  const mixTotal = AMOUNTS.reduce((s, a) => s + (mix[a] || 0) * a, 0);
  const target = left || grandTotal;
  const pct = target ? Math.round((mixTotal / target) * 100) : 0;
  const pkgLeft = (c) => c.packages - pkgsDone(c);

  return (
    <>
      <PageHero label="Behind the goal" title={<>How the <em>Numbers</em> Work</>}>
        Every number on our site comes from the list of what our partners asked for, multiplied by estimated store prices. Here's all the math, and what it would take to get there.
      </PageHero>

      <Section className="math-summary">
        <div className="grand">
          <div><span>Total goal</span><b>{money0(grandTotal)}</b></div>
          <div><span>Pledged so far</span><b>{money0(raised)}</b></div>
          <div><span>Still to go</span><b>{money0(left)}</b></div>
        </div>
        <p className="equation">
          {parts.map((p, i) => (
            <span key={p.key} className="eq-wrap">
              <span className="eq-op" aria-hidden={i === 0}>{i > 0 ? "+" : ""}</span>
              <span className="eq-part"><b>{money0(p.value)}</b><small>{p.label}</small></span>
            </span>
          ))}
          <span className="eq-wrap"><span className="eq-op">=</span><span className="eq-part"><b>{money0(listTotal)}</b><small>Everything on the list</small></span></span>
          <span className="eq-wrap"><span className="eq-op">&#8594;</span><span className="eq-part eq-total"><b>{money0(grandTotal)}</b><small>Our goal, rounded up</small></span></span>
        </p>
        <p className="goal-note"><strong>{money0(grandTotal)} would complete the wishlists of every organisation we're supporting:</strong> all {num(d.people.reduce((s, c) => s + c.packages, 0))} care packages, every partner wishlist, the animal shelter, wildlife, bird and farm supplies, and the wrapping event. We rounded the {money0(listTotal)} list up to {money0(grandTotal)} to leave a little room for price changes and tax.</p>
      </Section>

      <Section className="alt" label="What it would take" title="How Many People at Each Amount"
        lead={left ? `We still need ${money0(left)} in items or money. Here's how many people that takes if everyone gave the same amount.` : "We've reached the goal. Thank you. Here's how many people it took at each amount."}>
        <div className="table-wrap card">
          <table className="items compact">
            <thead><tr><th><L long="If everyone gave" short="Each gives" /></th><th className="num"><L long="People to reach the full goal" short="For the full goal" /></th><th className="num"><L long="People to cover what's left" short="For what's left" /></th></tr></thead>
            <tbody>
              {AMOUNTS.map((a) => (
                <tr key={a}><td className="nowrap"><b>{money0(a)}</b> each</td><td className="num">{num(Math.ceil(grandTotal / a))}</td><td className="num">{left ? num(Math.ceil(left / a)) : "Done"}</td></tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3 className="h3 mt">Try a mix</h3>
        <p className="muted">Most drives get a mix of small and large gifts. Change the numbers to see how far a mix would go.</p>
        <div className="card">
          <div className="table-wrap">
            <table className="items calc compact">
              <thead><tr><th>Gift</th><th className="num"><L long="How many people" short="People" /></th><th className="num"><L long="Adds up to" short="Total" /></th></tr></thead>
              <tbody>
                {AMOUNTS.map((a) => (
                  <tr key={a}>
                    <td><b>{money0(a)}</b></td>
                    <td className="num">
                      <span className="stepper">
                        <button type="button" aria-label={`Fewer people giving ${money0(a)}`} onClick={() => setMix((m) => ({ ...m, [a]: Math.max(0, (m[a] || 0) - 1) }))}>−</button>
                        <input type="number" min="0" inputMode="numeric" aria-label={`People giving ${money0(a)}`} value={mix[a] ?? 0}
                          onChange={(e) => setMix((m) => ({ ...m, [a]: Math.max(0, parseInt(e.target.value) || 0) }))} />
                        <button type="button" aria-label={`More people giving ${money0(a)}`} onClick={() => setMix((m) => ({ ...m, [a]: (m[a] || 0) + 1 }))}>+</button>
                      </span>
                    </td>
                    <td className="num">{money0((mix[a] || 0) * a)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot><tr><td>Total</td><td className="num">{num(mixPeople)}</td><td className="num">{money0(mixTotal)}</td></tr></tfoot>
            </table>
          </div>
          <div className="bar big mix-bar" aria-hidden="true"><span style={{ width: Math.min(100, pct) + "%" }} /></div>
          <p className="mix-result" aria-live="polite">
            {mixTotal >= target
              ? <><strong>{num(mixPeople)} people</strong> giving this mix would cover {left ? "everything that's left" : "the whole goal"}.</>
              : <><strong>{num(mixPeople)} people</strong> giving this mix would cover <strong>{pct}%</strong> of {left ? "what's left" : "the goal"}, leaving {money0(target - mixTotal)} to go.</>}
          </p>
        </div>

        <h3 className="h3 mt">Or cover whole packages</h3>
        <p className="muted">What one package costs, and what it would cost to cover every package still needed.</p>
        <div className="table-wrap card">
          <table className="items compact">
            <thead><tr><th>Package</th><th className="num"><L long="One package" short="Each" /></th><th className="num"><L long="Still needed" short="Left" /></th><th className="num"><L long="Cost to cover them" short="To cover" /></th></tr></thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c.id}><td>{c.name}</td><td className="num">{money(c.pkgCost)}</td><td className="num">{num(pkgLeft(c))}<span className="long"> of {num(c.packages)}</span></td><td className="num">{money0(pkgLeft(c) * c.pkgCost)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section label="Item by item" title="Care Packages & Animal Bundles"
        lead="Every package gets one of each item. Package cost = the items added up. Subtotal = package cost × how many packages.">
        {categories.map((c) => (
          <details key={c.id} className="items-toggle">
            <summary>{c.name}{c.kind === "person" ? " package" : ""}: {money(c.pkgCost)} × {num(c.packages)} = {money0(c.total)}</summary>
            <div className="table-wrap">
              <table className="items compact">
                <thead><tr><th>Item</th><th className="num">Cost each</th><th className="num">× {num(c.packages)} {c.kind === "person" ? "packages" : "bundles"}</th></tr></thead>
                <tbody>{c.items.map((i) => <tr key={i.id}><td>{i.name}</td><td className="num">{money(i.cost)}</td><td className="num">{money(i.cost * c.packages)}</td></tr>)}</tbody>
                <tfoot><tr><td>{c.items.length} items</td><td className="num">{money(c.pkgCost)}</td><td className="num">{money(c.total)}</td></tr></tfoot>
              </table>
            </div>
          </details>
        ))}
        <h3 className="h3 mt">Wishlists</h3>
        <p className="muted">Each wishlist total = quantity × cost for every item, added up.</p>
        {supplies.map((g) => (
          <details key={g.id} className="items-toggle">
            <summary>{g.name}: {g.items.length} items = {money0(g.total)}</summary>
            <div className="table-wrap">
              <table className="items compact">
                <thead><tr><th>Item</th><th className="num">Qty</th><th className="num">Cost each</th><th className="num">Total</th></tr></thead>
                <tbody>{g.items.map((i) => <tr key={i.id}><td>{i.name}</td><td className="num">{num(i.qty)}</td><td className="num">{money(i.cost)}</td><td className="num">{money(i.qty * i.cost)}</td></tr>)}</tbody>
                <tfoot><tr><td>Total</td><td className="num">{num(g.items.reduce((s, i) => s + i.qty, 0))}</td><td /><td className="num">{money(g.total)}</td></tr></tfoot>
              </table>
            </div>
          </details>
        ))}
      </Section>

      <Section className="alt" narrow label="Fine print" title="How We Count">
        <ul className="guide-list">
          <li><strong>Prices are estimates.</strong> We used typical store and bulk prices in Pinellas County. Real prices change, and buying in bulk often costs less.</li>
          <li><strong>Quantities come from our partners.</strong> Package counts and wishlist amounts are what each organisation told us they need. They may change as partners confirm.</li>
          <li><strong>Pledged items count at their estimated price,</strong> and only up to the amount we need. Extra items still help but don't add to the total.</li>
          <li><strong>Money pledges count when they're made.</strong> The money box on the main page shows what has actually been received and spent.</li>
          <li><strong>Every dollar goes to items on this list.</strong> {S.taxNote}</li>
        </ul>
        <p className="mt cta-row"><a className="btn" href="/#help">Get involved</a> <a className="btn btn-ghost" href="/#needs">See what we need</a></p>
      </Section>
    </>
  );
}
