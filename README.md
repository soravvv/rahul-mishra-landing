# Rahul Mishra Advisory: landing page refactor

This is the legacy HTML/CSS/JS landing page rebuilt as a semantic, mobile-first React page. It has a working local-only registration form and a fast production build.

- **Live:** https://rahul-mishra-landing.vercel.app/
- **Source:** https://github.com/soravvv/rahul-mishra-landing
- **Legacy findings:** [docs/LEGACY_AUDIT.md](docs/LEGACY_AUDIT.md)

---

## 1. Setup and local deployment

You need Node.js **22.12 or newer** (tested on 24.12.0) and npm (tested on 11.6.2). No API keys, backend or accounts are needed.

```bash
npm ci                 # exact versions from package-lock.json
npm run dev            # dev server, http://127.0.0.1:5173
npm test               # 48 Vitest + Testing Library tests
npm run lint           # ESLint with the Airbnb config
npm run build          # production build into dist/
npm run preview        # serve dist/ at http://127.0.0.1:4173
```

**Deployment:** any static host works. Build with `npm run build` and publish `dist/`. The live site uses Vercel: framework preset Vite, build command `npm run build`, output directory `dist`. All asset paths are root-relative (`/assets/...`), so the site must be served from a domain root.

**Optional tools from the job pack.** These are kept byte-identical in `scripts/`.

```bash
npx playwright install webkit
npm run inspect:webkit -- http://127.0.0.1:4173          # opens WebKit with the Playwright inspector

npx playwright install chromium                          # or set CHROME_CHANNEL=chrome to use installed Google Chrome
npm run measure:4g -- https://rahul-mishra-landing.vercel.app/
```

The measurement writes `measurement-output/`, which is ignored by Git.

## 2. Project structure

```
index.html                    preloads the hero image; <noscript> explanation
public/assets/                supplied SVGs (logo, hero, 3 icons) + favicon
src/
  main.jsx                    React root (StrictMode)
  App.jsx                     page composition: skip link → Header → main → Footer
  global.css                  reset, base type, .container, skip link, focus ring
  styles/
    tokens.css                palette, fluid type scale, spacing, radii (from TECHNICAL_SPEC)
    shared.module.css         reusable section/eyebrow/heading/button/card classes
  content/
    pageContent.json          supplied copy, byte-identical to PAGE_CONTENT.json
    formFields.js             the four field definitions and service options
  features/registration/
    validation.js             pure rules + messages (no React, no DOM)
    useRegistrationForm.js    controlled state, submit/reset, focus management
  components/
    Brand/BrandLogo.jsx       logo linked to #top (header + footer)
    Header/Header.jsx         header#top, collapsible primary nav
    Hero/Hero.jsx             the single h1, CTAs, img[data-hero]
    Services/Services.jsx     section#services; ServiceCard.jsx is one <article>
    Approach/Approach.jsx     section#approach, ordered steps
    RegistrationForm/         section#register: RegistrationForm.jsx + FormField.jsx
    Footer/Footer.jsx         footer nav + section#privacy
  test/                       Vitest setup + the supplied fixture JSON
docs/LEGACY_AUDIT.md          legacy observations and the migration plan
scripts/                      supplied 4G measurement + WebKit inspector (unchanged)
```

**How the pieces fit together:**
- Each component lives in its own folder with a CSS Module. Components get their copy through props from `App.jsx`, which reads `pageContent.json`. To change the text, edit the JSON and leave the JSX alone.
- The form is split into three layers:
  - **Rules** (`validation.js`) are pure and unit-tested.
  - **State** (`useRegistrationForm.js`) is a hook.
  - **View** (`RegistrationForm.jsx` and `FormField.jsx`) renders the fields.

**Runtime dependencies:** `react` and `react-dom` 19.2.0. No other runtime package is used.

**Dev dependencies, all pinned:**
- Vite 7.2.2 and `@vitejs/plugin-react` 5.0.4
- Vitest 3.2.4, jsdom 26.1.0 and Testing Library (`react` 16.3, `dom` 10.4, `user-event` 14.6, `jest-dom` 6.6)
- ESLint 8.57.1 with `eslint-config-airbnb` 19.0.4 and its react, hooks, jsx-a11y and import plugins
- Playwright 1.51.1, used only by the supplied scripts

## 3. Legacy script removal

| Removed file | Replaced by |
|---|---|
| `legacy_site/scripts/legacy-fixed-layout.js` | Fluid CSS: `.container { width: min(100% - 2.5rem, 70rem) }`, `img { max-width: 100%; height: auto }`. No resize listener. |
| `legacy_site/scripts/legacy-banner.js` | Nothing. The timer banner is gone, and the stable hero copy replaces it. |
| `legacy_site/scripts/legacy-registration.js` | `useRegistrationForm` + `validation.js` (React state, real field checks). |

None of these files, their script tags or their logic are in `src/`, `index.html`, `public/` or `dist/`. I confirmed this by searching for the file names, `setInterval`, `1180px` and `Review complete`. The 3.3 MiB `legacy-hero.png` is not shipped either. The hero is now the supplied 1,126-byte SVG.

## 4. Styling and breakpoints

- **Mobile-first CSS Modules** that use the design tokens in `src/styles/tokens.css`. Every colour comes from the spec palette.
- **Type:** Arial/system sans-serif with fluid sizes. The h1 goes from 38 px to 54 px, h2 from 28 px to 35 px and body text from 16 px to 18 px, scaling between 375 px and 1440 px wide.
- **Structural thresholds:** these are the only layout breakpoints in the code. Containers and images stay fluid at every width in between.

| Width | Hero | Services | Approach | Registration | Navigation |
|---|---|---|---|---|---|
| < 640px | 1 column | 1 column | stacked | stacked | collapsed (Menu button) |
| 640–1023px (`min-width: 40rem`) | 1 column | **2 columns**, 3rd card wraps | stacked | stacked | collapsed |
| ≥ 1024px (`min-width: 64rem`) | **2 columns** | **3 columns** | 3 columns | **copy + form side by side** | **expanded** |

- **Containers:** content width is 1120 px at the most, with 20 px gutters on mobile.
- **Controls:** form controls are at least 48 px high.
- **Navigation below 1024 px:** a real `<button>` with `aria-expanded`/`aria-controls` toggles the menu. Escape closes it and returns focus to the button, and choosing a link also closes it.
- **Other:** focus is always visible (a 3 px gold ring), and smooth scrolling turns off under `prefers-reduced-motion`.

## 5. Form behaviour (local only)

- The form has four controlled fields: **Full name**, **Business email**, **Company** and **Service area**. Each has a visible `<label for>`. The supplied fixtures are never pre-filled.
- **Rules:**
  - **Full name:** trimmed, 2–60 Unicode code points.
  - **Company:** trimmed, 2–80 characters.
  - **Email:** trimmed, WHATWG email syntax, and the domain must contain a dot with no empty labels. Plus tags, mixed case and subdomains are accepted. Whitespace and a second `@` are rejected.
  - **Service area:** must be one of the three options. The empty "Choose a service" option fails.
- **Review registration** (a click, or Enter in any field) runs the same handler. It calls `preventDefault()` and validates every field.
  - When a field is invalid, its inline message is linked by `aria-describedby`, `aria-invalid="true"` is set, and a `role="status"` summary says something like "Check 3 fields and try again." Focus moves to the first invalid field after render.
  - When everything is valid, the page shows exactly: *Your details passed the on-page checks. Nothing has been sent.*
- **While editing:**
  - Other values are kept.
  - A field that is showing an error is re-checked as you type, so the error clears as soon as the field is corrected.
  - Any edit after a success removes the success message.
- **Clear form** resets the values, errors and status without reloading, and returns focus to Full name.
- **Privacy:**
  - The form has no `action`, the fields have no `name`, and nothing calls `fetch` or uses storage or cookies.
  - React renders input as text, so markup typed into a field is never parsed.
  - Without JavaScript, a `<noscript>` message explains the page, and there is no way to submit.

## 6. Airbnb React/JSX review

I checked the code against the [official guide](https://javascript.airbnb.tech/react/) by hand and with ESLint. `npm run lint` uses `eslint-config-airbnb` 19.0.4 with the `airbnb` and `airbnb/hooks` presets and finishes with **0 errors and 0 warnings**.

**Manual checks:**
- One component per file, with PascalCase `.jsx` file names.
- Function components and hooks only.
- Single quotes in JS and double quotes in JSX attributes.
- Stable keys: `id`, `href` or the step title, never array indexes.
- Every button has an explicit `type`.
- Props are never mutated.
- Repeated markup (fields, cards, links) comes from data maps.

**Rules turned off for React 19, with reasons** (see `.eslintrc.cjs`):

| Rule | Why |
|---|---|
| `react/react-in-jsx-scope`, `react/jsx-uses-react` | The automatic JSX runtime doesn't need `import React`. |
| `react/prop-types` | React 19 removed runtime propTypes checks, so the package would do nothing. Props are documented with JSDoc and covered by the component tests instead. |
| `react/require-default-props` | React 19 ignores `defaultProps` on function components. Defaults are written as default parameters. |
| `import/no-unresolved` for `@vitejs/plugin-react` only | The plugin ships an ESM-only `exports` map that `eslint-import-resolver-node` can't read. Vite resolves it normally. |
| `react/jsx-props-no-spreading` (2 commented lines in `FormField.jsx`) | The `<input>` and `<select>` share one explicit props object, so the aria wiring can't drift between them. |

`scripts/` (the supplied helpers) is excluded from lint so the files stay byte-identical to the originals.

## 7. Assets and credits

The logo, hero illustration and three service icons are the original SVGs from the job pack (see SOURCE_CREDITS.txt in the pack). They are used as supplied: 255 to 1,126 bytes each, already minified to one line. `favicon.svg` (263 B) is the logo mark cropped from the supplied logo. Every image has intrinsic `width`/`height` to prevent layout shift. The hero has `fetchpriority="high"` and a `<link rel="preload">`. The decorative service icons use `alt=""` because the headings next to them repeat their meaning.

The starter code is MIT licensed (see `LICENSE`). npm dependencies keep their own licences.

**Production bundle:**

| File | Raw | Gzip |
|---|---|---|
| JS (React 19 + app) | 206 KB | 65.2 KB |
| CSS | 9.4 KB | 2.6 KB |
| HTML | 1.2 KB | 0.6 KB |

## 8. Test environments and results (29 November 2026)

| Browser / engine | How it was run | Result |
|---|---|---|
| **Google Chrome 158.0.8127.88** (branded, macOS) | Playwright 1.51.1 `channel: 'chrome'`, plus the Claude desktop browser pane, against the live site | Pass: all 9 widths, keyboard, anchors, every form scenario, 200 % zoom |
| **Firefox Developer Edition 162.0** (branded, macOS) | Driven over WebDriver BiDi with puppeteer-core 24.10.0, against the live site | Pass: all 9 widths, keyboard, empty/invalid/valid (Enter) and clear |
| **Playwright WebKit 18.4** (build 2140, macOS) | Playwright 1.51.1 `webkit`, against the live site | Pass: all 9 widths, anchors, every form scenario. This is a **WebKit engine test, not a Safari certification.** |

- **Widths checked:** 320, 375, 639, 640, 768, 900, 1023, 1024 and 1440 px. 200 % zoom was emulated as a 720 CSS-px viewport at 2× DPR.
- **WebKit keyboard note:** on macOS, WebKit's Tab key skips links by default. Option+Tab reached the skip link and the menu links, and Escape behaved correctly.
- **Not done:** no real screen-reader session (VoiceOver/NVDA) was performed. The accessibility checks were keyboard, DOM and attribute checks.
- **Automated suite:** 48 Vitest tests, all passing.

Full results are in `TEST_RESULTS.csv`, delivered with the submission.

## 9. Controlled 4G results

These numbers come from the supplied `scripts/measure-load.mjs`, run on the **live production deployment** with `CHROME_CHANNEL=chrome`. The helper used:
- Google Chrome 158.0.8127.88, headless
- download 1.6 Mbps, upload 750 kbps, latency 150 ms
- CPU 1×, viewport 390 × 844 at DPR 1, mobile and touch emulation
- cache disabled and service workers blocked, with a fresh browser context for each run

| Run | Timestamp (UTC) | readyMs | documentLoadMs | Pass (< 2000) |
|---|---|---|---|---|
| 1 | 2026-11-29T10:13:14.936Z | 1649.7 | 1609.1 | ✅ |
| 2 | 2026-11-29T10:13:16.741Z | 778.8 | 750.0 | ✅ |
| 3 | 2026-11-29T10:13:17.662Z | 794.8 | 761.1 | ✅ |

**The maximum readyMs was 1649.7 ms, which is under the 2000 ms limit.** Here, "ready" means the h1 is visible, `img[data-hero]` is visible and decoded, and the form is visible, timed from the start of navigation.

**Limitations:**
- Run 1 includes DNS, TLS and CDN-edge warm-up for the first request from this machine. Runs 2 and 3 show the steady-state cold-cache time.
- This is a simulated network profile and is no guarantee for real-world 4G networks.
- The raw JSON and the three run screenshots are delivered in `Evidence/measurement-output/`.
