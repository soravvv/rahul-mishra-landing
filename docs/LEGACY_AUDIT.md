# Legacy audit: Rahul Mishra Advisory landing page

- **Audited:** 29 November 2026
- **Legacy source:** `INPUT_FILES/legacy_site/` from the job pack. These files are not part of this repository.
- **How it was run:** `python3 -m http.server 8080 --bind 127.0.0.1` inside `legacy_site/`.
- **Viewer:** the Chromium-based browser pane of the Claude desktop app.
  - It emulated a 375 × 812 viewport and was also viewed at 1440 px.
  - Values were read through DevTools-style JavaScript on the live page.
- **Evidence:** `Evidence/legacy-375-overflow.jpg`. It shows the page cut off at 375 px with the banner in its taller state.

## 1. What was observed

| # | Symptom | Measured value | Source path |
|---|---------|----------------|-------------|
| L1 | Fixed-width shell causes horizontal overflow on phones | At a 375 px viewport the document is **1236 px wide**. `.landing-shell` is forced to `1180px` (plus 2 × 28 px padding). The page cannot be read without sideways scrolling or zooming out. | `legacy.css` (`.landing-shell{width:1180px}`), `scripts/legacy-fixed-layout.js` |
| L2 | The script re-applies fixed sizes on every resize | `forceDesktopLayout()` runs on load and on every `resize`. It writes `width:1180px` to the shell and `width:480px` to the hero image as inline styles, which override any responsive CSS. | `scripts/legacy-fixed-layout.js` |
| L3 | Fixed form and column widths | `form{width:680px}`, `input,select{width:620px}` (measured at **648 px** rendered), `.old-hero>div{width:580px}`, `.old-services>div{width:330px}`, `.old-nav{margin-left:220px}` | `legacy.css` |
| L4 | Timer banner shifts the layout | Every **2200 ms** the banner text rotates through 3 messages. Its padding switches between `20px` and `42px 20px`. The banner height changed **56 px → 100 px → 56 px** (sampled at 4.6 s, 6.9 s, 9.3 s and 11.6 s). Everything below it moved by **44 px**: `#register` top went 1033 → 1077 → 1033. The result is repeated layout shift (CLS) while the user reads or types. | `scripts/legacy-banner.js`, `#rotating-banner` in `index.html` |
| L5 | Form feedback does no validation | With every field empty, **Review registration** shows the generic `Review complete.` No field is checked. No `aria-invalid` is set (0 elements), and focus does not move. The script also prevents native submission, which is intentional. | `scripts/legacy-registration.js` |
| L6 | Fields have no labels | There are **0 `<label>` elements**. The visible captions are `<span>`s with no association, so screen readers announce unlabeled edit fields. The email field is `type="text"` with no `autocomplete`. | `index.html` |
| L7 | The page fails completely without JavaScript | The button is shipped as `disabled` and is only enabled by the script. The `<noscript>` text gives no further context. | `index.html`, `scripts/legacy-registration.js` |
| L8 | No semantic structure | **0** `header`, `nav`, `main`, `section` or `footer` elements. Everything is a `div`. There is no skip link and the menu cannot collapse. The page has one `h1`. | `index.html` |
| L9 | Oversized hero raster | `assets/legacy-hero.png` is a **3,462,593-byte** (3.3 MiB) uncompressed 1200 × 960 RGB PNG. At the 4G profile used for acceptance (1.6 Mbps) it alone would take about **17 s** to download. An identical-looking `hero_workflow.svg` is **1,126 bytes**. | `index.html`, `assets/legacy-hero.png` |
| L10 | Copy has drifted from the content source | The hero alt text is `Planning board illustration`, not the supplied `imageAlt`. The approach steps are flattened into one sentence. The privacy note is missing its last sentence. The "Explore services" CTA and the eyebrow are missing. | `index.html` vs `PAGE_CONTENT.json` |
| L11 | Low base font size | `body` is `14px`, below the 16 px mobile / 18 px desktop specification. | `legacy.css` |

No baseline load time is claimed for the legacy page. As the brief says, only its asset sizes were inspected.

## 2. What happened to each legacy script

| Legacy file | Action in the React version |
|-------------|-----------------------------|
| `legacy_site/scripts/legacy-fixed-layout.js` | **Removed** with no replacement script. Fluid, mobile-first CSS takes its place: a `min(100% - 2.5rem, 70rem)` container and `max-width:100%; height:auto` images. Layout changes only at `min-width: 40rem` and `min-width: 64rem`. |
| `legacy_site/scripts/legacy-banner.js` | **Removed**. The rotating banner is gone, and so are its timer and geometry changes. The supplied stable hero copy (eyebrow, H1, body, two CTAs) replaces it. |
| `legacy_site/scripts/legacy-registration.js` | **Removed**. The replacement is `RegistrationForm` with the `useRegistrationForm` hook (controlled React state) and pure validators in `src/features/registration/validation.js`. |

None of the three files, their `<script>` tags or their imperative DOM code exist in `src/`, `index.html` or `dist/`. This is verified with `grep`, as recorded in TEST_RESULTS R02.

## 3. Other migration changes

- **Hero image:** the 3.3 MiB PNG becomes the 1.1 KB supplied SVG. It has intrinsic `width`/`height` (1200 × 960) to prevent layout shift, `fetchpriority="high"` and a `<link rel="preload">`, and carries `data-hero` for the 4G helper.
- **Semantic structure:**
  - `header#top` › `nav`, then `main#main` with sections `#services`, `#approach` and `#register`, then `footer` › `section#privacy`.
  - The skip link goes to `main`.
  - Below 1024 px a real `<button>` toggles the menu, with `aria-expanded`/`aria-controls` and Escape to close.
- **Form:**
  - Each field has a visible `<label for>`, inline errors linked through `aria-describedby`, and `aria-invalid`.
  - A `role="status"` live summary reports the result, and focus moves to the first invalid field.
  - The exact success message is shown, and **Clear form** resets everything without a reload.
  - The form has no `name` attributes and no `action`, and makes no network, storage or logging calls.
- **Without JavaScript:** a `<noscript>` explanation appears, and no data-submission path exists.
- **Copy:** all copy comes from `src/data/pageContent.json`, which is byte-identical to the supplied `PAGE_CONTENT.json`.
