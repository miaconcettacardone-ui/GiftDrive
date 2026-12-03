# ProjectNEMO Holiday Gift Drive

A React site for [giftdrive.projectnemo.org](https://giftdrive.projectnemo.org). It explains the drive (mission, what's needed, costs, who it helps, timeline) and collects sign-ups for **item donations**, **money pledges**, **volunteers**, **help requests** and **contact messages**. Responses go to a Google Sheet, and the site's content is read from the same sheet.

## Files

| File | What it is |
|---|---|
| `src/data/config.js` | Built-in copy of the content (used only if the sheet can't be read) and the form URL. |
| `src/pages/` | The pages: `Home.jsx` (with its sections in `home/`), `TheMath.jsx`, `Contact.jsx`, `Packing.jsx`. |
| `src/components/Layout.jsx` | Header, phone menu and footer. Every link on the site is listed here. |
| `src/lib/derive.js` | All the totals and progress math, shared by every page. |
| `src/styles.css` | ProjectNEMO brand styles (palette and fonts from the Master Brand Book). |
| `index.html`, `the-math.html`, `contact.html`, `packing.html` | One file per page address. |
| `public/` | Images, `CNAME` (the custom domain) and the old `numbers.html` redirect. |
| `.github/workflows/deploy.yml` | Builds the site and publishes it to GitHub Pages on every push to `main`. |
| `google-apps-script/Code.gs` | Backend that saves sign-ups to the Google Sheet and serves the content. |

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

1. Push to the `main` branch of the `GiftDrive` repo.
2. Repo **Settings → Pages** → Source: **GitHub Actions**. The workflow in `.github/workflows/deploy.yml` builds and publishes the site on every push (it takes about a minute).
3. Under **Custom domain**, keep `giftdrive.projectnemo.org`, with **Enforce HTTPS** ticked.

## 3. Point giftdrive.projectnemo.org at GitHub (GoDaddy DNS)

In GoDaddy: **Domain Portfolio → projectnemo.org → DNS → Add New Record**:

| Type | Name | Value |
|---|---|---|
| CNAME | giftdrive | `miaconcettacardone-ui.github.io` |

The main projectnemo.org site is untouched. DNS usually updates within an hour; then tick **Enforce HTTPS** in the repo's Settings → Pages.

## Preview locally

Needs Node.js 18 or newer.

```bash
npm install
npm run dev
```
Then open http://localhost:5173. `npm run build` makes the finished site in `dist/`.

## Editing the content (no code)

Everything on the site (wording, dates, drop-off times, shifts, packages, items,
prices, quantities, brands, stores and organisations) comes from the green
"Site:" tabs in the sign-ups Google Sheet. Edit a cell, reload the site, done.
The sheet's "Read me" tab explains each tab.

`src/data/config.js` is the built-in fallback, used only if the sheet can't be read.
