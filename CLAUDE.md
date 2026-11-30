# website

## Role
The public website for Merge Battles, `juice-gaming/website`, served by GitHub Pages from the
root of `main` at `https://juice-gaming.com`. It exists for Google Play: `/privacy/` is the
privacy policy URL and `/delete-account/` is the Data safety account deletion URL. `README.md` is
the manual: files, editing, DNS, and "How this site is built and why".

## Rules
- **The privacy policy describes this site too.** It says the site has no cookies, analytics,
  trackers or scripts and loads nothing from other sites — **except `delete-account/`**, which the
  policy names as loading Google's sign-in script (T-25, owner 2026-11-30). Do not add JavaScript,
  web fonts, embeds, images from a CDN or any third-party request anywhere else.
- **Web deletion (T-25):** `delete-account/delete-account.js` renders the Google Identity Services
  button (the **Web** OAuth client `659187668136-cfait4c2v7egkfli7png5ffg2edmfpa8`, whose authorised
  JavaScript origins include `https://juice-gaming.com`), shows a confirm step (masked email from
  the token, decoded on the device; what is deleted; 30 days), then posts
  `{ provider: 'google', idToken }` to `https://merge-battles-staging.juice-gaming.com/api/v1/auth/account/deleteByIdentity`
  (staging is the only hosted backend; move `API` and the CSP's `connect-src` together when
  production exists). Every verified token answers `202 { status: 'received' }`, so the result text
  covers both "closed" and "no account linked". A missing button, a 401, 404, 429 or no answer each
  get their own message. The ID token is never stored. No One Tap prompt, so Google sets no cookie
  on `juice-gaming.com`.
- **The policy is written for the game as planned** (owner instruction, 2026-11-25): Google
  sign-in, in-app purchases through Google Play Billing, in-app deletion under Settings → Delete
  account, an app-generated device ID, and automatic deletion of guest accounts after 12 months
  without a login. Some of these did not exist when it was written. When one of them changes, the
  policy changes in the same piece of work, and so does the Effective date.
- **The policy must cover every purpose ticked in Play's Data safety form** (`juice/TASKS.md`
  T-12). Analytics on purchase records, player IDs and game events is explained under "Testing
  game settings" (`#testing`), because gameplay configs are A/B-tested on purchases (owner,
  2026-11-25). Add a purpose to the form only together with the policy text for it.
- **Account deletion answers (owner, 2026-11-25, `juice/TASKS.md` T-68):** linked accounts never
  expire; **no deletion on an email alone** — an email gets a reply pointing to Settings → Delete
  account in the game (reinstall + "Continue with Google" if the game is gone), or Sign in with
  Google on `delete-account/` (T-25); guests delete in the game only; purchase records up to 7 years, anonymised; a banned
  Google-linked account leaves a one-way hash of its Google ID and the ban reason for 2 years;
  deletion cannot be undone. Both pages state these; change both together.
- **Values the owner has to confirm** are the retention periods: server logs 30 days, security
  records 12 months, purchase records up to 7 years, game events 13 months in Google Cloud (EU),
  anonymised within 30 days of a deletion (owner, 2026-11-26, T-32; BigQuery partitions 395 days). They appear on both `privacy/` and
  `delete-account/`, so change both.
- The controller is **Dor Tal, trading as Juice Gaming**, contact `info@juice-gaming.com`. No
  postal address is published. Do not invent one.
- `delete-account/` must name the app and developer as on the Play listing: **Merge Battles**,
  **Juice Gaming** (the Play developer name since 2026-11-25).
- Relative links everywhere except `404.html` (root-absolute, because Pages serves it at any depth).
- **Do not delete `CNAME`.** Pages drops the custom domain without it.
- **`oidc/staging/` is the staging cluster's OIDC issuer** (`.well-known/openid-configuration` + `jwks.json`, public keys only; AWS reads it to trust a pod's token, 2026-11-27). Change it only with `juice/infra` (the k3s signing key, `gcp/k3s-staging-jwks.json`), and keep `.nojekyll`, or the dot-folder is not served.
- **Every page shares one header and one footer**, copied by hand into each file (there is no
  build to include them). Changing the navigation or the footer means changing `index.html`,
  `privacy/index.html`, `delete-account/index.html`, `accessibility/index.html` and `404.html`
  together. The navigation is
  Home, Games, About, Contact (anchors on the home page); Privacy policy, Delete account and
  Accessibility statement are in the footer. No hamburger: see README, *Design*.
- **Colours come from the logo** and live only in `style.css`'s `:root` blocks, with the WCAG
  contrast of every text/background pair in the comment above them. A new colour pair gets its
  ratio computed and added there; text must reach 4.5:1 in both schemes. Orange `#ff8e12` is
  never text on cream.
- **A layout change must not change the legal wording.** Diff the text inside `<main>` of
  `privacy/` and `delete-account/` before and after.
- **`accessibility/` is the accessibility statement (הצהרת נגישות)** required by regulation 35ה
  of the 2013 service accessibility regulations: Hebrew (`lang="he" dir="rtl"`) and English. It
  states the standard (SI 5568 / WCAG 2.0 AA, checked against WCAG 2.1 AA), what was done, how and
  when it was checked, known limitations and the contact (Dor Tal, `info@juice-gaming.com`, fix
  within 60 days). **Change its "Last reviewed" date and "How we checked" whenever the site is
  re-checked**, and keep the site at AA: see `juice/reports/Israeli accessibility law - website and app.md`.
  No accessibility toolbar or overlay: the law does not require one and it would be a script.
- Push to `main`. There is no CI, no version and no build.
