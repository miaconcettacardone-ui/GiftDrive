/* =====================================================================
   Turns the Google Sheet's green "Site:" tabs into the site's content.
   Each part is only replaced if the sheet gives something usable for it,
   otherwise the built-in copy in config.js is used.
   ===================================================================== */
import { ICONS } from "../lib/icons.js";

// rows (first row = headers) -> [{header: value}]
function table(rows) {
  if (!Array.isArray(rows) || rows.length < 2) return [];
  const head = rows[0].map((h) => String(h).trim().toLowerCase());
  return rows
    .slice(1)
    .filter((r) => r.some((c) => String(c).trim()))
    .map((r) => Object.fromEntries(head.map((h, i) => [h, String(r[i] == null ? "" : r[i]).trim()])));
}
// value of the first column whose header starts with `prefix`
const get = (row, prefix) => {
  const k = Object.keys(row).find((h) => h.startsWith(prefix));
  return k ? row[k] : "";
};
const num = (v) => {
  const n = parseFloat(String(v).replace(/[^0-9.\-]/g, ""));
  return isFinite(n) ? n : 0;
};
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "item";
const list = (s) => String(s).split(/[,;\n]/).map((x) => x.trim()).filter(Boolean);
const isUrl = (s) => /^https?:\/\/\S+$/i.test(s);
const isEmail = (s) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s);
function isoDate(s) {
  s = String(s).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) return `${m[3]}-${m[1].padStart(2, "0")}-${m[2].padStart(2, "0")}`;
  const d = new Date(s);
  return isNaN(d) ? "" : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// Build the parts of window.SITE that the sheet provides. Each part is
// only replaced if the sheet gives something usable for it.
export function fromSheet(c, S) {
  const out = {};

  // Settings
  const settings = {};
  (c.settings || []).slice(1).forEach((r) => {
    const k = String(r[0] || "").trim();
    if (k) settings[k] = String(r[1] == null ? "" : r[1]).trim();
  });
  ["driveName", "mission", "missionExtra", "paymentLabel", "serviceHoursNote", "payNote", "taxNote"].forEach((k) => {
    if (settings[k]) out[k] = settings[k];
  });
  const goal = Number(String(settings.goal || "").replace(/[$,\s]/g, ""));
  if (goal > 0) out.goal = goal;
  const sponsorMin = Number(String(settings.sponsorMin || "").replace(/[$,\s]/g, ""));
  if (sponsorMin > 0) out.sponsorMin = sponsorMin;
  if (isEmail(settings.contactEmail || "")) out.contactEmail = settings.contactEmail;
  // Only well-known payment sites are allowed, so a wrong or unsafe link can't appear on the site.
  const trustedPay = /^https:\/\/([a-z0-9-]+\.)*(zeffy\.com|paypal\.com|paypal\.me|venmo\.com|givebutter\.com|gofundme\.com|donorbox\.org|givelively\.org|square\.link|squareup\.com|stripe\.com)(\/|$)/i;
  // A blank paymentLink in the sheet keeps the one in config.js (the Stripe card link).
  if (settings.paymentLink) out.paymentLink = trustedPay.test(settings.paymentLink) ? settings.paymentLink : "";
  if ("venmo" in settings) {
    const v = settings.venmo.replace(/^@/, "");
    out.venmo = /^[A-Za-z0-9_-]{2,40}$/.test(v) ? v : "";
  }
  if ("paypalMe" in settings) {
    const pp = settings.paypalMe.replace(/^.*paypal\.me\//i, "").replace(/\/.*$/, "");
    out.paypalMe = /^[A-Za-z0-9]{2,40}$/.test(pp) ? pp : "";
  }
  if ("zelle" in settings) out.zelle = settings.zelle.length < 80 ? settings.zelle : "";
  if (settings.wrapRoleDetail || settings.deliverRoleDetail) {
    out.volunteerRoles = S.volunteerRoles.map((r) => ({ ...r, detail: settings[r.id + "RoleDetail"] || r.detail }));
  }

  // Dates
  const dates = table(c.dates)
    .map((r) => ({ date: isoDate(get(r, "date")), dateLabel: get(r, "shown"), label: get(r, "title"), detail: get(r, "detail") }))
    .filter((t) => t.date && t.label);
  if (dates.length) out.timeline = dates.sort((a, b) => a.date.localeCompare(b.date));

  // Drop-off windows
  const slots = table(c.dropoff).map((r) => get(r, "drop")).filter(Boolean);
  if (slots.length) out.dropoffSlots = slots;

  // Shifts
  const shifts = table(c.shifts)
    .map((r, i) => {
      const role = /deliver/i.test(get(r, "role")) ? "deliver" : "wrap";
      return { id: `${role}-${i}`, role, label: get(r, "shift"), when: get(r, "when") };
    })
    .filter((s) => s.label || s.when);
  if (shifts.length) out.volunteerShifts = shifts;

  // Organizations
  const statuses = ["direct", "confirmed", "interested", "contacting"];
  const orgs = table(c.orgs)
    .filter((r) => get(r, "name"))
    .map((r) => {
      const status = get(r, "status").toLowerCase();
      return {
        id: get(r, "id") || slug(get(r, "name")),
        name: get(r, "name"),
        type: get(r, "kind"),
        city: get(r, "area"),
        status: statuses.includes(status) ? status : "contacting",
        about: get(r, "about"),
        // "Wishlist" column (older Sheets call it "Website"); "Homepage" is their main site
        link: [get(r, "wishlist"), get(r, "website")].find(isUrl) || "",
        site: isUrl(get(r, "homepage")) ? get(r, "homepage") : "",
      };
    });
  const orgList = orgs.length ? orgs : S.orgs;
  if (orgs.length) out.orgs = orgs;
  const orgId = (token) => {
    const t = token.toLowerCase();
    const o = orgList.find((x) => x.id.toLowerCase() === t || x.name.toLowerCase() === t);
    return o && o.id;
  };

  // Groups + items
  const shopKey = (name) => {
    const n = name.toLowerCase();
    return Object.keys(S.shops).find((k) => k === n || S.shops[k].name.toLowerCase() === n);
  };
  const groups = table(c.groups).filter((r) => get(r, "name"));
  const items = table(c.items).filter((r) => get(r, "item"));
  if (groups.length && items.length) {
    const seen = new Set();
    const itemsFor = (gid) =>
      items
        .filter((r) => get(r, "group") === gid)
        .map((r) => {
          let id = get(r, "id") || `${gid}-${slug(get(r, "item"))}`;
          while (seen.has(id)) id += "-2";
          seen.add(id);
          const it = { id, name: get(r, "item"), cost: num(get(r, "cost")) };
          if (get(r, "suggested")) it.brand = get(r, "suggested");
          it.qty = Math.max(0, Math.round(num(get(r, "qty"))));
          return it;
        });
    const categories = [];
    const supplies = [];
    groups.forEach((r) => {
      const id = get(r, "id") || slug(get(r, "name"));
      const tokens = list(get(r, "goes to"));
      const ids = tokens.map(orgId).filter(Boolean);
      const base = {
        id,
        name: get(r, "name"),
        icon: (ICONS[get(r, "icon")] && get(r, "icon")) || "gift",
        blurb: get(r, "description"),
        note: get(r, "note"),
        stores: list(get(r, "nearby")),
        shops: list(get(r, "online")).map(shopKey).filter(Boolean),
      };
      const its = itemsFor(id);
      if (!its.length) return;
      if (/supply/i.test(get(r, "type"))) {
        const withQty = its.filter((i) => i.qty > 0);
        if (withQty.length) supplies.push({ ...base, goesTo: ids.length ? ids : tokens.join(", ") || "Wherever needed", items: withQty });
      } else {
        const packages = Math.max(0, Math.round(num(get(r, "how many"))));
        if (packages > 0)
          categories.push({ ...base, kind: /shelter|animal|bundle/i.test(get(r, "type")) ? "animal" : "person", packages, goesTo: ids,
            items: its.map(({ qty, ...i }) => i) });
      }
    });
    if (categories.length) {
      out.categories = categories;
      out.supplies = supplies;
    }
  }
  // Thank-you list (only people who said we can thank them by name)
  const levels = ["monthly", "whale", "shark", "sea turtle", "starfish"];
  const thanks = table(c.thanks)
    .filter((r) => get(r, "name"))
    .map((r) => {
      const level = get(r, "level").toLowerCase();
      return {
        name: get(r, "name"),
        business: get(r, "business"),
        level: levels.includes(level) ? level : "starfish",
        link: isUrl(get(r, "website")) ? get(r, "website") : "",
        sponsor: /^y/i.test(get(r, "sponsor")),
        logo: /^https:\/\/\S+$/i.test(get(r, "logo")) ? get(r, "logo") : "",
      };
    });
  if (Array.isArray(c.thanks) && c.thanks.length) out.thanks = thanks;

  return out;
}
