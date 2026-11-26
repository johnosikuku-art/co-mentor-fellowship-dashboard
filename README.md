# Educate! Co-Mentor Fellowship Recruitment — Dashboard

Source files for the Co-Mentor Fellowship recruitment tooling built on top of the
Google Sheet **"Educate! Co-Mentor Fellowship Recruitment Data - 2027"**.

## What's in this repo

| File | Purpose |
|---|---|
| `CoMentor_AppsScript_Webhook.gs` | Apps Script bound to the Sheet. Receives the Kobo form webhook and writes each submission into the **Co-Mentor Applications** tab. |
| `Dashboard_AppsScript_Addon.gs` | Apps Script that adds a **📊 Co-Mentor Dashboard** menu to the Sheet and serves data from the **Dashboard Data** tab to the dashboard UI. |
| `Dashboard_AppsScript_Addon.html` | The dashboard UI itself (HTML/CSS/D3.js) — opened as a modal dialog from the Sheets menu. Shows applicant breakdowns, the eligibility self-check, and the HR-verified eligibility results (overall, by region, by Community Unit, and criteria drill-down). |

## How these two files are installed

Both script files live in the **same Apps Script project**, attached to the Google
Sheet (Extensions → Apps Script):

1. Paste `Dashboard_AppsScript_Addon.gs` in as a new **Script** file named `Dashboard`.
2. Paste `Dashboard_AppsScript_Addon.html` in as a new **HTML** file, also named `Dashboard`.
3. Save, close the Apps Script tab, and reload the Sheet.
4. Use the **📊 Co-Mentor Dashboard → Open Dashboard** menu item that appears.

`CoMentor_AppsScript_Webhook.gs` is a separate script file in the same project that
Kobo's webhook posts to; it's included here for completeness/version history.

## Why there's no standalone web page here

An earlier version of this dashboard was also built as a Claude "Dashboard" artifact
(a live web page hosted by Claude, driven by a small runtime Claude provides). That
page calls Claude-specific JavaScript helpers to load and chart the data, so its HTML
can't simply be dropped into GitHub Pages or any other static host as-is — it only
runs inside Claude.

If you'd like a genuinely standalone version that could be hosted on GitHub Pages
(fetching the published Sheet data directly via its CSV/JSON export URL, with no
Claude or Apps Script dependency), that's a separate build — just ask and I can put
one together.

## Data source

Google Sheet ID: `1LHZJTjko-NEaL0xhfK44WhTTPg0m5j7YzZtMq0SdpF8`
("Educate! Co-Mentor Fellowship Recruitment Data - 2027")

Key tabs: Mentor Preload, Co-Mentor Applications, Co-Mentor Database, Eligible
Mentors, Eligible Mentors List, Dashboard Data, Official Mentor Records, README.
