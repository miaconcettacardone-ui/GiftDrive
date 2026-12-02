/**
 * ProjectNEMO Gift Drive — form backend.
 * Saves every sign-up to this Google Sheet (one tab per type) and
 * emails you a notification. Also serves live progress to the website.
 *
 * Setup: see README.md → "Connect the form to a Google Sheet".
 */

// Who gets an email for each new sign-up. Leave "" to turn off.
const NOTIFY_EMAIL = "";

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
           "Shifts", "Can drive", "Group size", "Notes", "Status"],
    row: (d) => [d.shifts, d.canDrive, d.groupSize, d.notes, "Signed up"],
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
    const base = [new Date(), d.firstName, d.lastName, d.email, clean(d.phone), d.organization, d.contactPref];
    sheet.appendRow(base.concat(tab.row(d)).map(clean));

    if (NOTIFY_EMAIL) {
      MailApp.sendEmail(NOTIFY_EMAIL, `New ${tab.name.replace(/s$/, "")}: ${d.firstName} ${d.lastName}`,
        JSON.stringify(d, null, 2));
    }
    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// GET ?progress=1 → totals the website uses for progress bars / "still needed".
// Returns only totals, never names or contact info.
function doGet(e) {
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

  return json(out);
}

function getTab(tab) {
  const ss = SpreadsheetApp.getActive();
  let sheet = ss.getSheetByName(tab.name);
  if (!sheet) {
    sheet = ss.insertSheet(tab.name);
    sheet.appendRow(tab.cols);
    sheet.getRange(1, 1, 1, tab.cols.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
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
