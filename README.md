# Kabir Crochet – price list site

A static page that reads items and prices from a Google Sheet. Update the sheet and the site updates; no redeploy and no domain needed.

## 1. Preview locally
```
python3 -m http.server 8000
```
Open http://localhost:8000 (it shows `sample-menu.csv` until you connect a sheet).

## 2. Set up the Google Sheet
1. Create a Google Sheet with these headers in row 1: `Category, Item, Description, Price, Photo, Available`
   (see `sample-menu.csv`). Put `no` in Available for sold-out items.
2. `Photo` is a direct image URL, or a file name placed in this folder (e.g. `images/tote.jpg`).
3. File → Share → Publish to web → choose the sheet tab and **Comma-separated values (.csv)** → Publish. Copy the link.
4. Paste it into `SHEET_CSV_URL` in `script.js`. Optionally set `WHATSAPP_NUMBER` and `CURRENCY`.

## 3. Host free (no domain purchase)
**GitHub Pages:** create a repo, upload these files, then Settings → Pages → deploy from the `main` branch. You get `https://<username>.github.io/<repo>/`.
(Alternatives: Firebase Hosting or Netlify, also free subdomains.)

## 4. QR code
Make a QR code of your site link (Chrome: Share → Create QR code, or any free generator). It never changes when prices do.
