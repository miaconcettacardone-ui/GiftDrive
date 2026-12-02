# ProjectNEMO Holiday Gift Drive

A static site for [giftdrive.projectnemo.org](https://giftdrive.projectnemo.org). It explains the drive (mission, what's needed, costs, who it helps, timeline) and collects sign-ups for **item donations**, **money pledges**, and **volunteers**. Responses go to a Google Sheet.

## Files

| File | What it is |
|---|---|
| `config.js` | **Edit this.** Mission, dates, items, prices, quantities, partner orgs, drop-off slots, volunteer shifts, form URL. |
| `index.html`, `styles.css`, `app.js` | The page. You shouldn't need to touch these. |
| `google-apps-script/Code.gs` | Backend that saves sign-ups to a Google Sheet. |
| `CNAME` | Tells GitHub Pages to serve the site at `giftdrive.projectnemo.org`. |

## 1. Connect the form to a Google Sheet (about 5 minutes)

1. Create a new Google Sheet (e.g. "Gift Drive Sign-ups").
2. In the sheet: **Extensions → Apps Script**. Delete what's there and paste in everything from `google-apps-script/Code.gs`.
   Optionally set `NOTIFY_EMAIL` at the top to get an email for each sign-up.
   Each person automatically gets an email receipt (item donors get a shopping list with
   suggested brands and links to buy online or at nearby stores). Turn this off with
   `SEND_RECEIPTS = false`. Set `PAYMENT_LINK` to include your donation link in money receipts.
   Google lets a free Gmail account send about 100 of these emails a day. Text-message
   receipts would need a paid service such as Twilio.
   When you deploy, Google asks you to allow the script to send email as you; that's for the receipts.
3. Click **Deploy → New deployment** → gear icon → **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
4. Click **Deploy**, approve the permissions, and copy the **Web app URL** (ends in `/exec`).
5. Paste it into `config.js` as `formEndpoint: "https://script.google.com/macros/s/.../exec"`.

Tabs (`Item Donations`, `Money Pledges`, `Volunteers`) are created automatically on the first sign-up. To cancel a pledge, type `Cancelled` in its **Status** column; it'll stop counting toward the progress bar.

> If you edit `Code.gs` later: **Deploy → Manage deployments → Edit → Version: New version → Deploy** (the URL stays the same).

## 2. Put it on GitHub Pages

1. Create a repo on GitHub (this one is `GiftDrive`) and push these files to the `main` branch.
2. Repo **Settings → Pages** → Source: **Deploy from a branch**, Branch: `main` / `(root)`.
3. Under **Custom domain**, enter `giftdrive.projectnemo.org` and save. Tick **Enforce HTTPS** once it's available.

## 3. Point giftdrive.projectnemo.org at GitHub (GoDaddy DNS)

In GoDaddy: **Domain Portfolio → projectnemo.org → DNS → Add New Record**:

| Type | Name | Value |
|---|---|---|
| CNAME | giftdrive | `miaconcettacardone-ui.github.io` |

The main projectnemo.org site is untouched. DNS usually updates within an hour; then tick **Enforce HTTPS** in the repo's Settings → Pages.

## Preview locally

```bash
python3 -m http.server 8000
```
Then open http://localhost:8000.

## Editing the content (no code)

Everything on the site (wording, dates, drop-off times, shifts, packages, items,
prices, quantities, brands, stores and organisations) comes from the green
"Site:" tabs in the sign-ups Google Sheet. Edit a cell, reload the site, done.
The sheet's "Read me" tab explains each tab.

`config.js` is the built-in fallback, used only if the sheet can't be read.
