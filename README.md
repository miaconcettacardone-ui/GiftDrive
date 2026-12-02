# Land2Sea Holiday Gift Drive

A static site for [giftdrive.land2sea.org](https://giftdrive.land2sea.org). It explains the drive (mission, what's needed, costs, who it helps, timeline) and collects sign-ups for **item donations**, **money pledges**, and **volunteers**. Responses go to a Google Sheet.

## Files

| File | What it is |
|---|---|
| `config.js` | **Edit this.** Mission, dates, items, prices, quantities, partner orgs, drop-off slots, volunteer shifts, form URL. |
| `index.html`, `styles.css`, `app.js` | The page. You shouldn't need to touch these. |
| `google-apps-script/Code.gs` | Backend that saves sign-ups to a Google Sheet. |
| `CNAME` | Tells GitHub Pages to serve the site at `giftdrive.land2sea.org`. |

## 1. Connect the form to a Google Sheet (about 5 minutes)

1. Create a new Google Sheet (e.g. "Gift Drive Sign-ups").
2. In the sheet: **Extensions → Apps Script**. Delete what's there and paste in everything from `google-apps-script/Code.gs`.
   Optionally set `NOTIFY_EMAIL` at the top to get an email for each sign-up.
3. Click **Deploy → New deployment** → gear icon → **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
4. Click **Deploy**, approve the permissions, and copy the **Web app URL** (ends in `/exec`).
5. Paste it into `config.js` as `formEndpoint: "https://script.google.com/macros/s/.../exec"`.

Tabs (`Item Donations`, `Money Pledges`, `Volunteers`) are created automatically on the first sign-up. To cancel a pledge, type `Cancelled` in its **Status** column; it'll stop counting toward the progress bar.

> If you edit `Code.gs` later: **Deploy → Manage deployments → Edit → Version: New version → Deploy** (the URL stays the same).

## 2. Put it on GitHub Pages

1. Create a repo on GitHub (e.g. `land2sea-gift-drive`) and push these files to the `main` branch.
2. Repo **Settings → Pages** → Source: **Deploy from a branch**, Branch: `main` / `(root)`.
3. Under **Custom domain**, enter `giftdrive.land2sea.org` and save. Tick **Enforce HTTPS** once it's available.

## 3. Point giftdrive.land2sea.org at GitHub (Squarespace Domains DNS)

land2sea.org is registered with Squarespace Domains. In Squarespace: **Domains → land2sea.org → DNS → Custom records**, add:

| Type | Host | Data |
|---|---|---|
| CNAME | giftdrive | `miaconcettacardone-ui.github.io` |

This leaves the main land2sea.org site untouched. DNS usually updates within an hour; then tick **Enforce HTTPS** in the repo's Settings → Pages.

## Preview locally

```bash
python3 -m http.server 8000
```
Then open http://localhost:8000.
