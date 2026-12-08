import { useSite } from "../../data/SiteContext.jsx";
import { Section } from "../../components/Bits.jsx";
import { money0 } from "../../lib/format.js";
import Icon from "../../components/Icon.jsx";

// Levels go by the value of what someone gave (money, or items at their
// estimated cost). Amounts themselves are never shown.
const LEVELS = [
  { id: "monthly", icon: "heart", name: "NEMO Guardians", range: "Give every month" },
  { id: "whale", img: "whale", name: "Whales", range: "$500 and up" },
  { id: "shark", img: "shark", name: "Sharks", range: "$100 to $499" },
  { id: "sea turtle", img: "turtle", name: "Sea Turtles", range: "$50 to $99" },
  { id: "starfish", img: "starfish", name: "Starfish", range: "Up to $49" },
];
const LevelIcon = ({ l }) => l.img
  ? <img className="level-img" src={`/images/levels/${l.img}.png`} alt="" />
  : <span className="thanks-icon"><Icon name={l.icon} /></span>;
const byName = (a, b) => (a.business || a.name).localeCompare(b.business || b.name);

// Business sponsors: logo (or name) linking to their website.
// Whale-level sponsors ($500+) get a bigger spot.
function SponsorTile({ p }) {
  const label = p.business || p.name;
  const big = p.level === "whale" ? "sponsor-big" : "";
  const body = p.logo
    ? <img src={p.logo} alt={label} loading="lazy" />
    : <span className="sponsor-name">{label}</span>;
  return p.link
    ? <a className={`sponsor-tile ${big}`} href={p.link} target="_blank" rel="noopener noreferrer sponsored">{body}</a>
    : <div className={`sponsor-tile ${big}`}>{body}</div>;
}

export default function Thanks() {
  const { S } = useSite();
  const people = Array.isArray(S.thanks) ? S.thanks : [];
  const sponsors = people.filter((p) => p.sponsor).sort(byName);
  const others = people.filter((p) => !p.sponsor);
  const min = money0(S.sponsorMin || 250);
  return (
    <Section id="thanks" className="alt" label="Thank you" title="Our Crew"
      lead="These generous people and businesses are helping us wrap up the holidays for our community. Thank you!">

      <div className="sponsors">
        <h3 className="thanks-head"><img className="level-img level-img-sq" src="/images/levels/supporters.svg" alt="" />Business Sponsors</h3>
        <div className="sponsor-grid">
          {sponsors.map((p) => <SponsorTile key={p.name + p.business} p={p} />)}
          <a className="sponsor-tile sponsor-cta" href="/get-involved.html#sponsor">
            <strong>Your logo here</strong>
            <span>Give {min} or more and we'll feature your business</span>
          </a>
        </div>
        <p className="muted sponsor-perks">
          <b>Businesses:</b> give {min} or more in money or items, and we'll show your logo with a link to your website here,
          and thank you on social media. Give $500 or more for a bigger, featured spot. <a href="/get-involved.html#sponsor">Become a sponsor →</a>
        </p>
      </div>

      {others.length > 0 && (
        <div className="thanks">
          {LEVELS.map((l) => {
            const list = others.filter((p) => p.level === l.id).sort(byName);
            if (!list.length) return null;
            return (
              <div className={`thanks-level lvl-${l.id.replace(" ", "-")}`} key={l.id}>
                <h3 className="thanks-head">
                  <LevelIcon l={l} />
                  {l.name}
                  <small>{l.range}</small>
                </h3>
                <ul className="thanks-list">
                  {list.map((p) => {
                    const label = p.business || p.name;
                    const inner = (
                      <>
                        <span className="thanks-name">{label}</span>
                        {p.business && <span className="thanks-sub">{p.name}</span>}
                      </>
                    );
                    return (
                      <li key={p.name + label}>
                        {p.link ? <a href={p.link} target="_blank" rel="noopener noreferrer">{inner}</a> : inner}
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      )}
      <p className="muted thanks-note">
        Want to join the crew? When you pledge, tick <b>"You can thank me by name."</b> We never show exact amounts.
      </p>
    </Section>
  );
}
