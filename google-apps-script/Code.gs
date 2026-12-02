/**
 * ProjectNEMO Gift Drive — form backend.
 * Saves every sign-up to this Google Sheet (one tab per type), emails the
 * person a receipt (with a shopping list for item donors), optionally emails
 * you a notification, and serves live progress to the website.
 *
 * Setup: see README.md → "Connect the form to a Google Sheet".
 */

// Who gets an email for each new sign-up. Leave "" to turn off.
const NOTIFY_EMAIL = "";

// Email each person a receipt / shopping list after they sign up.
// Free Gmail accounts can send about 100 emails a day from Apps Script.
const SEND_RECEIPTS = true;
const FROM_NAME = "ProjectNEMO Gift Drive";
const CONTACT_EMAIL = "inquiry@projectnemo.org"; // replies go here
const SITE_URL = "https://giftdrive.projectnemo.org";
const PAYMENT_LINK = ""; // fallback only: set paymentLink on the "Site: Settings" tab instead

// Online stores for "where to buy" links. Keep in sync with `shops` in config.js.
const SHOPS = {
  target: ["Target", "https://www.target.com/s?searchTerm="],
  walmart: ["Walmart", "https://www.walmart.com/search?q="],
  amazon: ["Amazon", "https://www.amazon.com/s?k="],
  chewy: ["Chewy", "https://www.chewy.com/s?query="],
  tractor: ["Tractor Supply", "https://www.tractorsupply.com/tsc/search/"],
};

const TABS = {
  items: {
    name: "Item Donations",
    cols: ["Submitted", "First name", "Last name", "Email", "Phone", "Organization", "Contact pref",
           "Items", "Item count", "Est. cost", "Drop-off", "Wrapping", "Notes", "Items JSON", "Status"],
    row: (d) => [d.itemsSummary, d.itemCount, d.estimatedCost, d.dropoff, d.wrap, d.notes, JSON.stringify(d.items || []), "Pledged"],
  },
  money: {
    name: "Money Pledges",
    cols: ["Submitted", "First name", "Last name", "Email", "Phone", "Organization", "Contact pref",
           "Amount", "Allocation", "Notes", "Status"],
    row: (d) => [d.amount, d.allocation, d.notes, "Pledged"],
  },
  volunteer: {
    name: "Volunteers",
    cols: ["Submitted", "First name", "Last name", "Email", "Phone", "Organization", "Contact pref",
           "Roles", "Shifts", "Can drive", "Group size", "Service hours", "Notes", "Status"],
    row: (d) => [d.roles, d.shifts, d.canDrive, d.groupSize, d.serviceHours, d.notes, "Signed up"],
  },
};

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const d = JSON.parse(e.postData.contents);
    const tab = TABS[d.type];
    if (!tab) return json({ ok: false, error: "Unknown type" });
    if (!d.email || !d.firstName) return json({ ok: false, error: "Missing name or email" });

    const sheet = getTab(tab);
    // Phone is saved as text (leading ' ) so the sheet keeps it exactly as typed.
    const phone = d.phone ? "'" + String(d.phone) : "";
    const base = [new Date(), d.firstName, d.lastName, d.email, phone, d.organization, d.contactPref];
    sheet.appendRow(base.concat(tab.row(d)).map(clean));

    if (NOTIFY_EMAIL) {
      MailApp.sendEmail(NOTIFY_EMAIL, `New ${tab.name.replace(/s$/, "")}: ${d.firstName} ${d.lastName}`,
        JSON.stringify(d, null, 2));
    }
    let receipt = false;
    if (SEND_RECEIPTS) {
      try { receipt = sendReceipt(d); } catch (err) { console.error("Receipt failed", err); }
    }
    return json({ ok: true, receipt: receipt });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// GET ?progress=1 → totals the website uses for progress bars / "still needed".
// Returns only totals, never names or contact info.
function doGet(e) {
  // ?content=1 → everything on the "Site:" tabs, plus progress, in one call
  if (e && e.parameter && e.parameter.content) {
    return json({ ok: true, content: siteContent(), progress: progress() });
  }
  return json(progress());
}

// ---------- site content (the green "Site:" tabs) ----------
const CONTENT_TABS = {
  settings: "Site: Settings", dates: "Site: Dates", dropoff: "Site: Drop-off times", shifts: "Site: Shifts",
  groups: "Site: Groups", items: "Site: Items", orgs: "Site: Organisations",
};
const CACHE_KEY = "site-content-v1";

function siteContent() {
  const cache = CacheService.getScriptCache();
  const hit = cache.get(CACHE_KEY);
  if (hit) return JSON.parse(hit);
  const ss = SpreadsheetApp.getActive();
  const out = {};
  Object.keys(CONTENT_TABS).forEach((k) => {
    const sh = ss.getSheetByName(CONTENT_TABS[k]);
    out[k] = sh && sh.getLastRow() > 0 ? sh.getDataRange().getDisplayValues() : [];
  });
  const text = JSON.stringify(out);
  if (text.length < 95000) cache.put(CACHE_KEY, text, 300); // 5 min; cleared on every edit
  return out;
}

// Runs automatically when someone edits the sheet, so changes show on the site right away.
function onEdit() {
  CacheService.getScriptCache().remove(CACHE_KEY);
}

// One value from the Settings tab (falls back to the constant above)
function setting(key, fallback) {
  try {
    const rows = siteContent().settings || [];
    const r = rows.find((x) => String(x[0]).trim() === key);
    return r && String(r[1]).trim() ? String(r[1]).trim() : fallback;
  } catch (_) {
    return fallback;
  }
}

function progress() {
  const out = { ok: true, items: {}, money: 0, volunteers: 0 };

  const itemSheet = SpreadsheetApp.getActive().getSheetByName(TABS.items.name);
  if (itemSheet && itemSheet.getLastRow() > 1) {
    const jsonCol = TABS.items.cols.indexOf("Items JSON");
    const statusCol = TABS.items.cols.indexOf("Status");
    itemSheet.getRange(2, 1, itemSheet.getLastRow() - 1, TABS.items.cols.length).getValues().forEach((r) => {
      if (String(r[statusCol]).toLowerCase() === "cancelled") return;
      try {
        JSON.parse(r[jsonCol] || "[]").forEach((x) => (out.items[x.id] = (out.items[x.id] || 0) + Number(x.qty || 0)));
      } catch (_) {}
    });
  }

  const moneySheet = SpreadsheetApp.getActive().getSheetByName(TABS.money.name);
  if (moneySheet && moneySheet.getLastRow() > 1) {
    const amtCol = TABS.money.cols.indexOf("Amount");
    const statusCol = TABS.money.cols.indexOf("Status");
    moneySheet.getRange(2, 1, moneySheet.getLastRow() - 1, TABS.money.cols.length).getValues().forEach((r) => {
      if (String(r[statusCol]).toLowerCase() === "cancelled") return;
      out.money += Number(r[amtCol]) || 0;
    });
  }

  const volSheet = SpreadsheetApp.getActive().getSheetByName(TABS.volunteer.name);
  if (volSheet && volSheet.getLastRow() > 1) {
    const sizeCol = TABS.volunteer.cols.indexOf("Group size");
    volSheet.getRange(2, 1, volSheet.getLastRow() - 1, TABS.volunteer.cols.length).getValues()
      .forEach((r) => (out.volunteers += Number(r[sizeCol]) || 1));
  }

  return out;
}

// ---------- receipts ----------
function h(v) {
  return String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function link(url, text) {
  return `<a href="${h(url)}" style="color:#8f5c1c;font-weight:600">${h(text)}</a>`;
}
function usd(n) {
  return "$" + Number(n || 0).toFixed(2);
}

function sendReceipt(d) {
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email || "")) return false;
  const paymentLink = setting("paymentLink", PAYMENT_LINK);
  const sheetEmail = setting("contactEmail", CONTACT_EMAIL);
  const contactEmail = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(sheetEmail) ? sheetEmail : CONTACT_EMAIL;
  const first = h(d.firstName);
  let subject, body;

  if (d.type === "items") {
    const rows = (d.shopping || []).slice(0, 150).map((it) => {
      const term = String(it.name || "").replace(/\(.*?\)/g, "").trim();
      const online = (it.shops || []).filter((k) => SHOPS[k])
        .map((k) => link(SHOPS[k][1] + encodeURIComponent(term), SHOPS[k][0])).join(" · ");
      const nearby = (it.stores || []).slice(0, 5)
        .map((st) => link("https://www.google.com/maps/search/" + encodeURIComponent(st + " near me"), st)).join(" · ");
      return `<tr><td style="padding:8px;border-top:1px solid #e8dcc8;vertical-align:top"><b>${h(it.qty)} ×</b></td>
        <td style="padding:8px;border-top:1px solid #e8dcc8"><b>${h(it.name)}</b>
        ${it.brand ? `<br><span style="color:#56704e">Suggested: ${h(it.brand)}</span>` : ""}
        ${online ? `<br>Online: ${online}` : ""}${nearby ? `<br>Nearby: ${nearby}` : ""}</td></tr>`;
    }).join("");
    const pickup = String(d.dropoff || "").indexOf("PICKUP") === 0;
    subject = "Your Gift Drive shopping list";
    body = `<p>Hi ${first},</p>
      <p>Thank you for pledging to buy gifts for the ProjectNEMO Holiday Gift Drive! Here's your shopping list:
      <b>${h(d.itemCount)} items, about ${usd(d.estimatedCost)}</b>.</p>
      <table style="border-collapse:collapse;width:100%;max-width:640px">${rows}</table>
      <p><b>${pickup ? "Pickup" : "Drop-off"}:</b> ${h(d.dropoff)}<br><b>Wrapping:</b> ${h(d.wrap)}</p>
      <p>${pickup ? "We'll be in touch to arrange the pickup." : "We'll email you the drop-off address before your time slot."}
      Please buy new, unused items and keep receipts if you'd like a donation record.</p>`;
  } else if (d.type === "money") {
    const things = (d.allocItems || []).slice(0, 80)
      .map((x) => `<li>${h(x.qty)} × ${h(x.label)} (${usd(x.qty * x.cost)})</li>`).join("");
    subject = "Your Gift Drive donation pledge";
    body = `<p>Hi ${first},</p>
      <p>Thank you for pledging <b>${usd(d.amount)}</b> to the ProjectNEMO Holiday Gift Drive!</p>
      <p><b>Where it goes:</b> ${h(d.allocation)}</p>
      ${things ? `<p>Your donation will buy:</p><ul>${things}</ul>` : ""}
      ${/^https?:\/\//.test(paymentLink) ? `<p>${link(paymentLink, setting("paymentLabel", "Complete your donation here"))}</p>` : "<p>We'll follow up with how to send your donation.</p>"}`;
  } else if (d.type === "volunteer") {
    subject = "You're signed up to volunteer";
    body = `<p>Hi ${first},</p>
      <p>Thank you for volunteering with the ProjectNEMO Holiday Gift Drive!</p>
      <p><b>You'll help:</b> ${h(d.roles)}<br><b>Shifts:</b><br>${h(d.shifts).replace(/\n/g, "<br>")}</p>
      ${String(d.serviceHours).indexOf("Yes") === 0 ? "<p><b>Service hours:</b> we'll verify your hours. Bring any form that needs signing.</p>" : ""}
      <p>We'll email the location and details before your first shift. If you can't make it, please let us know at least 48 hours ahead.</p>`;
  } else return false;

  const html = `<div style="font-family:Arial,sans-serif;color:#1a3c2a;line-height:1.5">${body}
    <p>Questions? Just reply to this email.</p>
    <p style="color:#56704e">ProjectNEMO · Educate · Conserve · Protect<br>${link(SITE_URL, SITE_URL.replace("https://", ""))}</p></div>`;
  MailApp.sendEmail({ to: d.email, subject: subject, htmlBody: html, name: FROM_NAME, replyTo: contactEmail });
  return true;
}

function getTab(tab) {
  const ss = SpreadsheetApp.getActive();
  let sheet = ss.getSheetByName(tab.name);
  if (!sheet) {
    sheet = ss.insertSheet(tab.name);
    sheet.appendRow(tab.cols);
    sheet.getRange(1, 1, 1, tab.cols.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
    sheet.getRange("E2:E").setNumberFormat("@"); // phone column as plain text
  }
  return sheet;
}

// Stop spreadsheet formula injection (values starting with = + - @)
function clean(v) {
  if (typeof v === "string" && /^[=+\-@]/.test(v)) return "'" + v;
  return v === undefined ? "" : v;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
