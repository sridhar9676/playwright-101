# Playwright 101 Assignment - Complete Guide & Project Log

This document is a full walkthrough of the Playwright 101 Assignment: what
the assignment asks for, what this repository implements, how to run it,
how to run it on the TestMu AI cloud grid, and what still needs to be done
by hand (account setup, sharing the repo, collecting session IDs, and
submitting). It also records what was actually done and verified while
building this repo, so anyone picking this up later - including a future
version of yourself - can see the full history in one place.

---

## 1. What the assignment asks for

The assignment ("Playwright 101 Assignment") asks you to automate three
test scenarios against TestMu AI's public Selenium Playground
(`https://www.testmuai.com/selenium-playground/`), then run that suite in
parallel on at least two different browser/OS combinations on the TestMu
AI cloud platform.

### Test Scenario 1 - Simple Form Demo
1. Open the Selenium Playground.
2. Click "Simple Form Demo".
3. Validate the URL contains `simple-form-demo`.
4. Create a variable holding a string value (e.g. "Welcome to TestMu AI").
5. Enter that value into the "Enter Message" text box.
6. Click "Get Checked Value".
7. Validate the same text appears under "Your Message:" on the right.

### Test Scenario 2 - Drag & Drop Sliders
1. Open the Selenium Playground and click "Drag & Drop Sliders".
2. Find the slider labelled "Default value 15" and drag it so the value
   becomes 95, validating the displayed value shows 95.

### Test Scenario 3 - Input Form Submit
1. Open the Selenium Playground and click "Input Form Submit".
2. Click "Submit" without filling in any fields.
3. Assert a "Please fill in the fields" style validation error appears.
4. Fill in Name, Email and the remaining fields.
5. Select "United States" from the Country dropdown using its visible text.
6. Click "Submit".
7. Validate the success message "Thanks for contacting us, we will get
   back to you shortly." appears.

### Execution requirements
- Run the suite in parallel on **at least 2 different browser/OS
  combinations** on the TestMu AI platform (the assignment's own example:
  Windows 10 + Chromium, and macOS Catalina + Firefox).
- Use **at least 3 different locator strategies** across the tests.
- Enable **network logs, video recording, screenshots and console logs**
  on every test run (via the TestMu AI desired-capabilities generator).

### Submission requirements
1. Push the project to a GitHub repository.
2. Share that repository **privately** with `admin@testmuaicertifications.com`.
3. Submit on the exam portal:
   - the GitHub repository URL,
   - the TestMu AI Test Session IDs from the Automation Dashboard,
   - your LinkedIn profile URL.
4. Submit within 36 hours of the deadline.

---

## 2. What this repository implements

```
src/
  pages/                      Page Object Model - one class per demo page
    BasePage.ts                shared navigation + "wait for hydration"
    SeleniumPlaygroundPage.ts  the Playground landing page / demo links
    SimpleFormDemoPage.ts      Scenario 1
    DragDropSlidersPage.ts     Scenario 2
    InputFormDemoPage.ts       Scenario 3
  utils/
    testmuaiCapabilities.ts    builds the TestMu AI CDP wsEndpoint + capabilities
test-data/
  inputFormData.ts             sample data for the input form test
tests/
  simple-form-demo.spec.ts     Scenario 1
  drag-drop-sliders.spec.ts    Scenario 2
  input-form-submit.spec.ts   Scenario 3 (empty-form validation + full submit)
.github/workflows/playwright.yml   CI: lint, type-check, local run, optional cloud run
playwright.config.ts          local projects + TestMu AI cloud grid projects
```

### Locator strategies used (3+ required)
- **id** selectors - `#name`, `#showInput`, `#inputCity`, `#message`, etc.
- **CSS attribute/class** selectors - `input[name="password"]`,
  `button.selenium_btn[type="submit"]`, `p.success-msg`
- **Playwright role + accessible name** locators -
  `getByRole('link', { name: 'Simple Form Demo', exact: true })`
- **Scoped descendant CSS** selectors - `#slider3 input[type="range"]`

### Notable implementation details
- **Hydration wait**: the Playground is a client-hydrated Next.js app.
  Typing or clicking immediately after `page.goto()` can silently do
  nothing because React hasn't attached its event handlers yet. Every
  page object waits for `networkidle` before interacting with the page.
- **Slider drag**: `DragDropSlidersPage.dragSliderTo()` performs a real
  mouse-drag gesture, then nudges the value to the exact target with
  keyboard arrow keys, because an `<input type="range">` spreads ~560px
  across 99 discrete steps, so a single mouse move can land 1-2 steps off.
  WebKit also drops keyboard focus from the slider thumb after a mouse
  drag, so focus is re-applied before every key press - this was found
  and fixed by actually testing against the live site in WebKit.
- **Cross-browser-safe validation check**: the empty-form error isn't a
  custom DOM element - it's the browser's native `required` field
  validation, and the exact wording differs per engine (Chromium/Firefox:
  "Please fill out this field.", WebKit: "Fill out this field"). The test
  checks `validity.valid === false` and that the message contains "fill",
  rather than hard-coding one browser's exact string.
- **Logs/video/screenshots on every run**: locally, `playwright.config.ts`
  sets `screenshot: 'on'`, `video: 'on'` and `trace: 'on'` so every run -
  pass or fail - produces a video, screenshot and trace (the trace embeds
  the network and console logs; open with `npx playwright show-trace`).
  On the TestMu AI grid, `network: true`, `video: true` and `console: true`
  are set under `LT:Options` in `src/utils/testmuaiCapabilities.ts`.

---

## 3. Running the suite locally

```bash
npm install
npx playwright install --with-deps
npm test               # Chromium + Firefox + WebKit, 12 tests total
npm run test:chromium  # single browser
npm run test:firefox
npm run test:webkit
npm run report         # open the last HTML report
npm run lint
npm run typecheck
```

All 12 local tests (4 per browser x 3 browsers) were run and verified
passing multiple times, including a repeat-each stress run, with zero
flaky failures.

---

## 4. Running the suite on the TestMu AI cloud grid

### 4.1 Create/sign in to a TestMu AI account
Sign up at TestMu AI using **the same email used for certification
registration** - this unlocks 100 free automation minutes. If those
minutes run out or the trial expires, email
`admin@testmuaicertifications.com` or `support@testmuai.com` to request
an extension.

### 4.2 Get your Access Key
On the Automation Dashboard, click **Access Key** (top-right) to find your
`LT_USERNAME` and `LT_ACCESS_KEY`.

### 4.3 Configure credentials locally
```bash
cp .env.example .env
```
Edit `.env`:
```
LT_USERNAME=your-testmuai-username
LT_ACCESS_KEY=your-testmuai-access-key
```
`.env` is git-ignored - it is never committed or pushed.

### 4.4 Run on the grid
```bash
npm run test:cloud
```
This runs all 3 scenarios on two Playwright projects defined in
`playwright.config.ts`:
- `testmuai:win10-chromium` - Windows 10 / Chromium
- `testmuai:macos-firefox` - macOS Sonoma / Firefox

Both projects run in parallel (Playwright's worker pool), and each session
appears on the TestMu AI Automation Dashboard with its video, network log,
console log and screenshots attached.

### 4.5 Known issue that was found and fixed
Two real problems were discovered by actually running against the grid,
not just reading docs:

1. **`.env` values weren't being picked up.** `playwright.config.ts`
   imported `src/utils/testmuaiCapabilities.ts` (which reads
   `process.env.LT_USERNAME`/`LT_ACCESS_KEY` at module load time) *before*
   calling `dotenv.config()`. Because imports are evaluated before the
   rest of a module's body, the credentials were read as `undefined` and
   the cloud projects silently didn't register. **Fix**: import
   `'dotenv/config'` as the very first line of `playwright.config.ts`, so
   the `.env` file is loaded before anything else reads `process.env`.
2. **macOS Catalina + Firefox was rejected by the grid** with:
   `"Firefox on Playwright v1.62+ is not supported on macOS Ventura or
   earlier. Please upgrade to macOS Sonoma or later, or use Playwright
   v1.61.x."` The assignment's "macOS Catalina" was only an example OS,
   not a strict requirement, so the Firefox project's platform was
   changed to **macOS Sonoma**, which the grid supports with the
   Playwright version pinned in `package.json`.

After both fixes, a full `npm run test:cloud` run completed with
**8/8 tests passing** (4 scenarios x 2 browser/OS combinations), with
real cloud session durations between ~20s and ~1.3min per test
(confirming genuine remote browser execution, not a local fallback).

---

## 5. Continuous Integration

`.github/workflows/playwright.yml` runs on every push/PR to `main`:
1. `npm run lint` and `npm run typecheck`.
2. `npm test` (Chromium/Firefox/WebKit), uploading the HTML report and
   videos/screenshots/traces as build artifacts.
3. An optional second job can run `npm run test:cloud` on the TestMu AI
   grid once `LT_USERNAME`/`LT_ACCESS_KEY` are added as repository secrets
   and the `ENABLE_TESTMUAI_CLOUD_CI` repository variable is set to
   `true`.

Both CI runs on this repository (`main`) completed with status
**success**.

---

## 6. What to do once the coding is done (manual steps)

These steps can't be automated from this project and need to be done by
hand, in order:

### Step 1 - Make the GitHub repository private
1. Go to the repo's **Settings -> Danger Zone**.
2. Click **Change visibility -> Change to private**.
3. Type the full repo name (e.g. `sridhar9676/playwright-101`) to confirm.

### Step 2 - Share it privately with the admin
1. **Settings -> Collaborators -> Add people**.
2. Enter `admin@testmuaicertifications.com` and send the invite.
3. Confirm it still shows under Collaborators after the repo is private
   (invites made while public normally carry over, but double-check).

### Step 3 - Run the cloud suite and collect Test Session IDs
1. Follow section 4 above to run `npm run test:cloud`.
2. On the TestMu AI **Automation Dashboard**, open the completed sessions.
3. For each one, click the **Test ID** button (top-right of the session
   view, next to the copy icon) to copy its Session ID.
4. Collect at least one Session ID per browser/OS combination (ideally
   all of them from the same successful batch run, to show the full
   parallel execution).

### Step 4 - Submit on the exam portal
Fill in the submission form with:
- **GitHub Repo URL**: the repository URL from Step 1/2.
- **Test Session IDs**: the IDs collected in Step 3.
- **LinkedIn Profile URL**: your own LinkedIn profile link.

### Step 5 - Mind the deadline
Submit within **36 hours of the deadline** stated in the assignment
instructions.

---

## 7. Quick reference - commands used in this project

| Purpose | Command |
|---|---|
| Install dependencies | `npm install` |
| Install browsers | `npx playwright install --with-deps` |
| Run all local browsers | `npm test` |
| Run one local browser | `npm run test:chromium` / `test:firefox` / `test:webkit` |
| Run on TestMu AI grid | `npm run test:cloud` |
| Headed debugging | `npm run test:headed` |
| Playwright Inspector | `npm run test:debug` |
| Open last HTML report | `npm run report` |
| Lint | `npm run lint` |
| Type-check | `npm run typecheck` |

---

## 8. Project history summary (what was actually done, in order)

1. Read the assignment PDF and `requirment.md`, and inspected the real
   Selenium Playground pages (simple form demo, slider demo, input form
   demo) to confirm exact element IDs/selectors instead of guessing.
2. Scaffolded a TypeScript Playwright project with ESLint, Prettier,
   `tsconfig.json`, and a Page Object Model structure.
3. Implemented all three test scenarios and verified them against the
   live site on Chromium, Firefox and WebKit - found and fixed a
   WebKit-only bug where keyboard focus was lost on the range slider
   after a mouse drag.
4. Ran the full local suite multiple times (including a repeat-each
   stress run) with zero flaky failures, plus lint and type-check passes.
5. Wrote the GitHub Actions CI workflow, the `.env.example`, and the
   README.
6. Pushed the project to `https://github.com/sridhar9676/playwright-101`
   on the `main` branch; the first CI run passed.
7. Wired up the TestMu AI cloud grid projects (`testmuai:win10-chromium`,
   `testmuai:macos-firefox`) using the CDP WebSocket endpoint documented
   by TestMu AI, with network/video/console logging enabled.
8. Ran `npm run test:cloud` with real TestMu AI credentials, found and
   fixed the `.env` load-order bug and the macOS Catalina/Sonoma
   compatibility issue (see section 4.5), then re-ran and got **8/8
   passing** across both browser/OS combinations.
9. Committed and pushed the fix; the second CI run also passed.
10. Collected the Test Session IDs from the TestMu AI Automation
    Dashboard for submission.

---

## 9. Troubleshooting

- **Local run can't find a browser** - run
  `npx playwright install --with-deps`.
- **Cloud run fails to connect / cloud projects don't show up in
  `--list`** - check that `.env` actually has `LT_USERNAME` and
  `LT_ACCESS_KEY` set, and that `playwright.config.ts` still imports
  `'dotenv/config'` as its first line.
- **Cloud run fails with a "not supported on macOS <version>" error for
  Firefox** - the grid requires a newer macOS version for newer
  Playwright releases; update the `platform` value for the Firefox
  project in `playwright.config.ts` to a supported macOS version (Sonoma
  or later, at time of writing).
- **Trial minutes exhausted** - email
  `admin@testmuaicertifications.com` or `support@testmuai.com` to request
  a trial extension.
