# Wedding website

Wedding invitation site for **Irena & Kryštof**, **29 May 2027, Donatův mlýn**, with an RSVP form. English and Czech.

## Rules
- **Never commit or push.** The user handles all git commits and pushes themselves. Leave changes in the working tree.

## Stack
- One-page static site: `index.html`, `css/themes.css`, `css/style.css`, `js/i18n.js`, `js/main.js`, `img/`. No build step, no framework, no Python.
- Hosting: GitHub Pages from `main` (repo `krystofhadas/svatebni-website`) on **hadasovi.cz** (`CNAME` file). Not live yet: domain needs registering, DNS pointing at GitHub, and Pages enabling.
- RSVP: HTML form → Google Apps Script web app (`apps-script/Code.gs`) → Google Sheet. The deployed URL goes in `RSVP_ENDPOINT` in `js/main.js` (empty for now).
- One reply per guest: every invite has a personal code in its link (`https://…/?code=K7M2`). The **Guests** sheet (`code | name | seats`) lists valid codes. The script rejects unknown codes and caps guest count at `seats`. A repeat reply on the same code **updates** the existing row in **Responses**, so there's always one row per invite.
- POST to Apps Script as `text/plain` JSON to avoid a CORS preflight.
- Invitations are web-only (personal links, no paper or QR codes planned).

## Look (kept switchable)
- All colours and fonts are tokens in `css/themes.css`; `css/style.css` only uses `var(--…)` and holds no raw colour values (except the `.tbd` marker and error red).
- Themes: `sage` (default), `terracotta`, `classic`. The default is `data-theme` on `<html>` in `index.html`; `?theme=<name>` previews another one.
- A floating theme picker shows everywhere except on hadasovi.cz.
- Adding a theme: add a `[data-theme="name"]` block in `themes.css`, add its fonts to the Google Fonts link in `index.html`, add a button to `#theme-picker`.
- Before launch: trim the Google Fonts link to the chosen theme's fonts.

## Languages
- English is the text in `index.html`; Czech is in `PAGE_CS` in `js/i18n.js`, matched by `data-i18n` keys. Any new or changed text needs both.
- Messages set from JS (countdown, form status) are in `MESSAGES` in `js/i18n.js`, both languages. Czech plurals: 1 / 2–4 / 5+.
- Apps Script returns error codes (`unknown_code`, `too_many_guests`, `failed`), not text; the page translates them.
- Starting language: `?lang=en|cs`, then the saved choice, then the browser language. EN/CZ toggle in the nav.

## Conventions
- Display fonts must render Czech diacritics properly (check `Kryštof`, `Donatův`); the Cormorant family places the háček wrong.
- Placeholder content is wrapped in `<span class="tbd">`, which shows it highlighted on the page. Remove the class when real content goes in, and update the list below.
- Form fields in `index.html` and `FIELDS` in `apps-script/Code.gs` must stay in sync.

## Phases
1. [x] One-page prototype with placeholders
2. [ ] Visual direction: pick or tweak a theme, hero photo
3. [ ] Real content
4. [ ] RSVP: final form fields, set up Sheet + deploy Apps Script, test new reply / repeat reply / bad code
5. [ ] Deploy to GitHub Pages on hadasovi.cz
6. [ ] Generate invite codes and personal links

## Placeholders (to fill in)
- Our story text
- Arrival time, full schedule, ceremony time (also `WEDDING_DATE` in `js/main.js`)
- Venue full address, directions, parking/transport
- Dress code
- Accommodation (rooms)
- Tent camping: where to pitch, price, facilities
- FAQ answers: plus-ones, children, gifts, photos
- RSVP deadline
- Contact email and phone (footer)
- Hero photo: `img/hero.jpg` is a wide 2:1 crop (faces centred) of a garden photo, shown as a short banner (max ~42vh) with the names below. Not overlaid: text would cover the faces
- RSVP form fields (current ones are placeholders: name, attending, guest count, tent, diet, message)

## Open decisions
- Visual references: bobankovic.cz, alexandbailey2024.com, dandelionsandgrace.fr, whitemagnoliabridal.com. Still need to ask what specifically is liked about each.
