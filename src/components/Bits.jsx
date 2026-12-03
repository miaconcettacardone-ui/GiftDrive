import { useSite } from "../data/SiteContext.jsx";
import { buyLinks, mapsLink } from "../lib/derive.js";

export function Section({ id, className = "", label, title, lead, narrow, children }) {
  return (
    <section id={id} className={`section ${className}`}>
      <div className={`wrap ${narrow ? "narrow" : ""}`}>
        {label && <p className="section-label">{label}</p>}
        {title && <h2>{title}</h2>}
        {lead && <p className="section-lead">{lead}</p>}
        {children}
      </div>
    </section>
  );
}

export const ExtLink = ({ href, children, ...rest }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>{children}</a>
);

export function OrgPills({ goesTo }) {
  const { orgNames, isPartner } = useSite();
  const orgs = orgNames(goesTo);
  if (!orgs.length) return <span className="pill">{String(goesTo)}</span>;
  return orgs.map((o) => <span key={o.id} className={`pill ${isPartner(o) ? "ok" : ""}`}>{o.name}</span>);
}

// "Target · Walmart · Amazon" + "In store: Dollar Tree" for one item
export function ShopCell({ item }) {
  const { S } = useSite();
  if (!item) return null;
  const online = buyLinks(S, item);
  const store = (item.stores || [])[0];
  return (
    <>
      {online.map((l, i) => (
        <span key={l.name}>{i > 0 && " · "}<ExtLink href={l.url}>{l.name}</ExtLink></span>
      ))}
      {store && (
        <>
          <br />
          <span className="muted">In store:</span> <ExtLink href={mapsLink(store)}>{store}</ExtLink>
        </>
      )}
    </>
  );
}

export function StillNeeded({ id, need }) {
  const { claimed } = useSite();
  const left = Math.max(0, need - (claimed[id] || 0));
  return <td className="num" data-label="Still needed">{left === 0 ? <span className="covered">Covered</span> : left}</td>;
}
