# picfolio.co.uk — publishing guide

This folder is the **holding site**: a quiet coming-soon page (marked noindex) plus the real privacy, support and 404 pages — everything the Chrome Web Store review needs, and nothing that launches the product. The full landing page lives in the sibling `picfolio-site-launch/` folder and stays OFF the internet until launch day.

## 1. Create the GitHub repo and push (Terminal, from this folder)

```
cd ~/Documents/Chrome\ ext/picfolio-site
git init -b main
git add .
git commit -m "Holding site: coming-soon page + privacy, support and 404"
```

On github.com: **New repository** → name `picfolio-site` → Public (Pages on private repos needs a paid plan) → create it EMPTY (no README). Then:

```
git remote add origin https://github.com/jeremy-lloyd/picfolio-site.git
git push -u origin main
```

## 2. Turn on GitHub Pages

Repo → **Settings → Pages** → Source: *Deploy from a branch* → Branch: `main`, folder `/ (root)` → Save.
Then in the **Custom domain** box type `picfolio.co.uk` and Save. (The CNAME file in this folder already matches — Pages will confirm rather than complain.)

## 3. Cloudflare DNS (dash.cloudflare.com → picfolio.co.uk → DNS → Records)

Add these, and set EVERY one's proxy toggle to **DNS only (grey cloud)** — GitHub can't issue the HTTPS certificate through the orange proxy:

| Type  | Name | Content |
|-------|------|---------|
| A     | @    | 185.199.108.153 |
| A     | @    | 185.199.109.153 |
| A     | @    | 185.199.110.153 |
| A     | @    | 185.199.111.153 |
| CNAME | www  | jeremy-lloyd.github.io |

Back in GitHub → Settings → Pages: wait for the DNS check to go green, then tick **Enforce HTTPS** (the certificate can take up to an hour or so to issue — the option greys out until it's ready).

## 4. Cloudflare Email Routing (same dashboard → Email → Email Routing)

Enable it (Cloudflare adds its MX records automatically), create the address **hello@picfolio.co.uk**, and forward it to your real inbox; verify the destination address from the confirmation email. The privacy and support pages already use this address — it must forward before the store submission goes in.

## 5. Verify

- https://picfolio.co.uk shows the coming-soon card over HTTPS
- https://picfolio.co.uk/privacy.html and /support.html load styled
- An email to hello@picfolio.co.uk reaches you

Then the Chrome Web Store submission can go in (see `picfolio-store-package.zip` → STORE-SUBMISSION.md).

Optional once live: GitHub → your profile **Settings → Verified domains** → add `picfolio.co.uk` — stops any other Pages site ever claiming the domain.

## Launch day (later — three steps)

1. In `../picfolio-site-launch/index.html`, set `LAUNCH = true` and paste the Chrome Web Store URL into `STORE_URL`.
2. Copy the launch folder over this repo folder:
   ```
   cp -R ~/Documents/Chrome\ ext/picfolio-site-launch/ ~/Documents/Chrome\ ext/picfolio-site/
   ```
3. ```
   cd ~/Documents/Chrome\ ext/picfolio-site
   git add .
   git commit -m "Launch: full site live"
   git push
   ```

The full landing page (with the hero animation, vignettes and pricing) replaces the holding card at the same address a minute or two later. Claude will prepare and check step 1's edit with you when the day comes.
