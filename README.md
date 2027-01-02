# micah-bigeagle.com

Personal site. Vite + React + TypeScript, deployed by AWS Amplify from `main` (build settings in `amplify.yml`, output in `build/`).

- `npm run dev`: local dev server
- `npm run build`: typecheck and build
- Content lives in `src/data.ts`; the resume PDF is `public/Mica-BigEagle-Resume.pdf` (generated from the Nexus dashboard, without phone number).
- Pull requests and `agent/**` branches are checked by GitHub Actions (`.github/workflows/ci.yml`): type check, build, `scripts/sync-and-verify.mjs` and `scripts/telemetry-check.mjs`, and a look at the built site in Chromium (`scripts/look.mjs`). Nothing there deploys.

## Addresses and search engines

- `npm run build` ends with `scripts/static-pages.mjs`. It writes every `src/<name>.html` as `build/<name>/index.html`, and `/ai` and `/work` as copies of `index.html` with their own title and `noindex`. A crawler then reads the page itself, without JavaScript.
- `amplify-rules.json` holds the full list for Amplify's "Rewrites and redirects" (app `d18u7bwyqlwb05`). Amplify does not read this file. It is applied with `aws amplify update-app --app-id d18u7bwyqlwb05 --region us-east-2 --custom-rules file://amplify-rules.json` (or pasted by hand in the console), **after** the build that contains the files is live. The list is in place since 2027-01-01. Amplify keeps answers in its CDN cache and only a new build clears it, so a change of the rules shows for every address only after the next build. An unknown address is sent on to `public/404.html` (a 302, then that page with 200 and `noindex`): Amplify has no rule that answers 404 and shows a page at once.
- A new page needs its two rules in `amplify-rules.json`, and the list applied again. `scripts/sync-and-verify.mjs` fails when a rule is missing.
- `public/sitemap.xml` lists the pages meant to be found in a search: home, guides, compare and Back to Live. The privacy and terms pages may be indexed but are not listed. `/ai`, `/work` and the two LifeNexus pages ask not to be indexed.

## Visitor tracking

The site is part of a resume test with three pages: the control page at `/`, the AI page at `/ai` and the Scale page at `/work`. Each resume PDF links to its own page.

Google Analytics 4 (`G-B6KTLNTBQH`) is loaded by the inline script in `index.html`, except on the pages under "Pages that are not counted". On top of what Google Analytics collects by itself (page views and the like), `src/abTelemetry.ts` sends the events below from the three pages. There is no other tracker, no cookie of our own and no personal data in any event. Google Analytics sets its own cookies.

The footer of each of the three pages tells visitors: "This site counts visits and clicks with Google Analytics.", with a link to Google's page on how it uses that data. Keep that line when a footer is reworked.

### Pages that are not counted

The app, extension and privacy pages (the `standalone` list in `src/main.tsx`) promise privacy, so a visit to them is not counted: the inline script in `index.html` stops before it loads Google Analytics, and `src/abTelemetry.ts` is never started there. Their addresses stand in `notCounted` in `index.html`; a new standalone page goes into both lists. Both check scripts fail when one of these pages loads or sends anything.

### Events

| Event | Sent when | Parameters |
| --- | --- | --- |
| `ab_variant_view` | One of the three pages opens. Once per page load. | `variant`, `path`, `preview` |
| `ab_dwell_30s` | The page has been open and visible for 30 seconds. Once per page load. | `variant` |
| `ab_cta_click` | A tracked link or button is clicked. A middle click on a link counts too, as it opens the link in a new tab. | `variant`, `cta` |
| `ab_resume_download` | A tracked link to a PDF is clicked. Sent just before the `ab_cta_click` of the same click. | `variant`, `pdf`, `cta` |
| `ab_specimen_open` | A project's notes are opened: from its card, row or tile, or with the previous and next buttons inside the notes on the control page. | `variant`, `specimen_id` |
| `ab_section_view` | A section has been at least half visible for one second. Once per section per page load. A section taller than the window counts when it fills half the window. | `variant`, `section` |
| `ab_scroll_depth` | The bottom edge of the window reaches 25, 50, 75 and 100 percent of the page's height. Once per mark per page load. A jump down the page sends every mark it passes. First measured one second after the page opens, or at the first scroll. | `variant`, `depth` |

Every event also carries `ref` when the visitor arrived with a per-application code (see below).

### Parameters

| Parameter | Values | Meaning |
| --- | --- | --- |
| `variant` | `control`, `ai`, `work` | Which of the three pages sent the event. |
| `path` | `/`, `/ai`, `/work` | The address path of the page. |
| `preview` | `true`, `false` | The page was opened with `?preview=1` (the switcher between the three pages). |
| `cta` | See "Button names". | Which button was used, and where on the page it sits. |
| `pdf` | `/Mica-BigEagle-Resume.pdf`, `/Mica-BigEagle-Resume-AI.pdf`, `/Mica-BigEagle-Resume-Scale.pdf` | The file the link points to. |
| `specimen_id` | `SPEC-01` to `SPEC-19` | The project, by its `id` in `src/data.ts`. |
| `section` | See "Sections". | The `id` of the section in the page. |
| `depth` | `25`, `50`, `75`, `100` | How far down the page the visitor got, in percent. |
| `ref` | A code of letters, digits and dashes, 16 characters at most. | The per-application code from `?r=`. Missing when there is none. |

### Button names (`cta`)

A link or button is tracked when it carries a `data-cta="<name>"` attribute. One listener in `startPageTracking` reports all of them, on all three pages alike. To track a new button, give it the attribute and add the name here.

| Name | Control page `/` | `/ai` and `/work` |
| --- | --- | --- |
| `resume_header` | Resume PDF in the top bar | Resume PDF in the top bar |
| `resume_hero` | (none) | Resume PDF button under the headline |
| `resume_contact` | Resume PDF button in the contact section | (none) |
| `resume_footer` | Resume in the footer | Resume PDF in the footer |
| `email_hero` | "Email Mica" under the headline (opens the mail program) | "Copy Email" under the headline (copies the address) |
| `email_contact`, `email_copy` | "Email Mica" and "Copy email" in the contact section | (none) |
| `github_hero`, `linkedin_hero` | GitHub and LinkedIn under the headline | GitHub and LinkedIn under the headline |
| `github_projects` | GitHub under the project cards | (none) |
| `github_contact`, `linkedin_contact` | GitHub and LinkedIn in the contact section | (none) |
| `github_footer`, `linkedin_footer` | (none) | GitHub and LinkedIn in the footer |
| `nav_brand` | The MB mark in the top bar | The name in the top bar |
| `nav_<section>` | `nav_work`, `nav_projects`, `nav_skills`, `nav_contact` | `/ai`: `nav_systems`, `nav_stack`, `nav_experience`. `/work`: `nav_gallery`, `nav_catalog`, `nav_career` |
| `hero_projects`, `hero_projects_plate` | "Browse specimen cabinet" and "Open full specimen cabinet" under the headline | (none) |
| `plate_<tab>`, `plate_prev`, `plate_next` | The numbers card beside the headline: `plate_mobile`, `plate_reliability`, `plate_ai_platform`, `plate_studio` and its two arrows | (none) |
| `filter_<category>` | Category buttons above the projects: `filter_all`, `filter_flagship_systems`, `filter_mobile_web`, `filter_games_studio`, `filter_browser_tools`. `filter_reset` is the reset button shown when a search finds nothing. | The same five category buttons |
| `project_<key>_<kind>` | A link inside a project's notes. `<key>` is the project's `key` in `src/data.ts`, `<kind>` is `live`, `demo`, `repo`, `store`, `page` or `legal`. | The same |
| `project_<key>_<kind>_card` | The launch link on a project card | (none) |
| `footer_guides`, `footer_compare`, `footer_llms`, `footer_ai_json` | The four documentation links in the footer | The same |
| `footer_ga_notice` | "How Google uses this data", the link in the footer line about Google Analytics | The same |
| `footer_privacy_<app>` | The five privacy policy links in the footer: `footer_privacy_meetmica`, `footer_privacy_split_view_tools`, `footer_privacy_many_timers`, `footer_privacy_back_to_live`, `footer_privacy_studio_dark` | (none) |

The three pages name a button by where it sits, so they can be compared button for button: a name that appears in both columns is the same button on every page.

Before 2026-12-26, `/ai` and `/work` used bare names: `email`, `github` and `linkedin` (one name for the button under the headline and the one in the footer) and `resume` (top bar and headline alike). Their footer resume link sent `ab_resume_download` only, and `ab_resume_download` had no `cta`. `project_<key>_<kind>` is unchanged since those pages went live.

### Sections (`section`)

The ids are listed per page in `AB_SECTIONS` in `src/abTelemetry.ts`.

| What it shows | Control page `/` | `/ai` | `/work` |
| --- | --- | --- | --- |
| Headline and first buttons | `hero` | `hero` | `hero` |
| Headline numbers | `numbers` | (inside `hero`) | (inside `hero`) |
| Projects | `projects` | `systems` (lead projects first), `index` (the full list) | `gallery` (screenshots), `catalog` (the full list) |
| Experience | `work` | `experience` | `career` |
| Education | `education` | `education` | `education` |
| Skills | `skills` | `stack` | `capabilities` |
| Contact | `contact` | (none) | (none) |
| Footer | `footer` | `footer` | `footer` |

### Per-application code (`?r=`)

A link such as `https://www.micah-bigeagle.com/ai?r=k7m2` carries a code for one application. The code is kept for the tab's session (`sessionStorage`) and added as `ref` to every event of that session, including the ones Google Analytics sends by itself. Only letters, digits and dashes are accepted, 16 characters at most; anything else is ignored. `?r=` stays in the address, so the page path with query string in Google Analytics carries it as well.

The code means nothing by itself. Which application it stands for is written down in a private ledger only, never in this repository and never on the site.

### Keeping our own visits out

- Open any page served by `index.html` once with `?owner=1`: that browser sends nothing from then on, neither these events nor Google Analytics' own. The flag is kept in `localStorage`, so it has to be set once in every browser and profile used, and again after site data is cleared. `?owner=0` removes it.
- `?preview=1` shows the switcher between the three pages. Events are still sent, and `ab_variant_view` says `preview: true`.

### Custom dimensions in Google Analytics

Reports can only split by a parameter once it is registered (Admin, Custom definitions, Create custom dimension, scope "Event"). These are needed, each with the event parameter of the same name: `variant`, `cta`, `section`, `depth`, `ref`, `specimen_id`, `pdf`. Register `preview` too if previews should be filtered out of reports. A dimension only holds data from the day it is registered.

### What this cannot see

- A resume link opened with the right-click menu ("Open link in new tab", "Save link as").
- A PDF opened by its own address, for example from a search result or a forwarded link: no script runs in a PDF.
- Visitors whose browser blocks Google Analytics or has JavaScript turned off.
- `/guides/` and `/compare/`: they are plain pages without Google Analytics. The app, extension and privacy pages are left out on purpose.
- What a visitor types into the project search box. It is not sent on purpose.

### Checking it

`node scripts/telemetry-check.mjs` (after `npm ci`) runs the tracking code against a stand-in for the browser and checks that the section ids, storage keys and event names in the pages, in `index.html` and in this file match `src/abTelemetry.ts`. It runs in GitHub Actions on every pull request.

`node scripts/look.mjs` does the same in a real browser (Chromium, through Playwright, installed in the GitHub Actions job only). It serves the built site, scrolls and clicks on all three pages and reads `window.dataLayer`; requests to Google are answered inside the job, so nothing is sent. It also takes pictures of the three pages at widths 390, 960 and 1920 (full page, first screen, footer). The pictures and `results.json` are kept with the run as the artifact `portfolio-look`: `gh run download <run id> -n portfolio-look`.
