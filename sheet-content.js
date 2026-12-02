/* =====================================================================
   Loads the drive's content from the Google Sheet's green "Site:" tabs
   (via the Apps Script web app) and starts the site with it.
   If the sheet can't be read, or a tab is empty or broken, the built-in
   copy in config.js is used for that part instead.
   ===================================================================== */
(function () {
  const STORE_KEY = "giftdrive-content-v1";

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
  function fromSheet(c, S) {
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
    if (isEmail(settings.contactEmail || "")) out.contactEmail = settings.contactEmail;
    if ("paymentLink" in settings) out.paymentLink = isUrl(settings.paymentLink) ? settings.paymentLink : "";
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

    // Organisations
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
          link: isUrl(get(r, "website")) ? get(r, "website") : "",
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
          icon: (window.ICONS && window.ICONS[get(r, "icon")] && get(r, "icon")) || "gift",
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
    return out;
  }
  window.giftDriveFromSheet = fromSheet; // exposed for testing

  async function boot() {
    const S = window.SITE;
    let content = null;
    let progress = null;
    if (S.formEndpoint) {
      try {
        const ctl = new AbortController();
        const timer = setTimeout(() => ctl.abort(), 8000);
        const res = await fetch(S.formEndpoint + (S.formEndpoint.includes("?") ? "&" : "?") + "content=1", { signal: ctl.signal });
        clearTimeout(timer);
        const j = await res.json();
        if (j && j.ok && j.content) {
          content = j.content;
          progress = j.progress || null;
          try { localStorage.setItem(STORE_KEY, JSON.stringify(content)); } catch (_) {}
        }
      } catch (e) {
        console.warn("Couldn't load the sheet; using the last saved copy", e);
        try { content = JSON.parse(localStorage.getItem(STORE_KEY)); } catch (_) {}
      }
    }
    if (content) {
      try {
        Object.assign(S, fromSheet(content, S));
      } catch (e) {
        console.warn("Sheet content couldn't be used; showing the built-in copy", e);
      }
    }
    document.documentElement.classList.remove("loading");
    window.giftDriveApp(progress);
  }
  boot();
})();
