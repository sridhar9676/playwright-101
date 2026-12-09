# Selenium Playground Playwright Tests

Playwright + TypeScript tests for a few of the demo pages on TestMu AI's
Selenium Playground (`https://www.testmuai.com/selenium-playground/`):

- **Simple Form Demo** - type a message, click "Get Checked Value", and
  check it comes back under "Your Message:".
- **Drag & Drop Sliders** - drag the "Default value 15" slider to 95.
- **Input Form Submit** - submit empty and check the validation error,
  then fill the form (Country picked by its visible label) and submit.

Each page has its own Page Object under `src/pages`, and the actual test
flow lives in `tests/`. The suite runs locally against Chromium, Firefox
and WebKit, and can also run on TestMu AI's cloud grid across two
browser/OS combinations at once.

## Project layout

```
src/
  pages/              Page objects - one per demo page
  utils/
    testmuaiCapabilities.ts   builds the TestMu AI grid connection string
test-data/
  inputFormData.ts    sample data for the input form test
tests/
  simple-form-demo.spec.ts
  drag-drop-sliders.spec.ts
  input-form-submit.spec.ts
.github/workflows/playwright.yml
playwright.config.ts
```

## Getting started

```bash
npm install
npx playwright install --with-deps
```

Run everything locally (Chromium, Firefox, WebKit):

```bash
npm test
```

Or target one browser:

```bash
npm run test:chromium
npm run test:firefox
npm run test:webkit
```

Other useful scripts:

```bash
npm run test:headed   # headed Chromium, handy while debugging
npm run test:debug    # Playwright Inspector
npm run report        # open the last HTML report
npm run lint
npm run typecheck
```

## Running on the TestMu AI cloud grid

The suite can also be pointed at TestMu AI's grid instead of a local
browser, so the same tests run on real OS/browser combinations with
video, network and console logging turned on. Two extra projects are
already wired up in `playwright.config.ts`:

- `testmuai:win10-chromium` - Windows 10 / Chromium
- `testmuai:macos-firefox` - macOS Catalina / Firefox

To use them, copy `.env.example` to `.env` and add your TestMu AI
username and access key (find both under **Access Key** on the
Automation Dashboard):

```bash
cp .env.example .env
```

```
LT_USERNAME=your-testmuai-username
LT_ACCESS_KEY=your-testmuai-access-key
```

Then run:

```bash
npm run test:cloud
```

Both projects run in parallel, and the sessions (with video, network log,
console log, screenshots) show up on the TestMu AI Automation Dashboard.
Without the two env vars set, these projects simply don't register, so
`npm test` and CI never need cloud credentials.

Connection details live in `src/utils/testmuaiCapabilities.ts`, following
TestMu AI's Playwright docs (`wss://cdp.lambdatest.com/playwright` with a
`capabilities` query string). To add another browser/OS combination, add
an entry to `cloudProjects` in `playwright.config.ts` and reuse
`buildTestMuAiWsEndpoint()`.

## CI

`.github/workflows/playwright.yml` lints, type-checks and runs the local
suite on every push/PR, uploading the HTML report and videos/screenshots
as build artifacts. A second job can run the TestMu AI grid job too, once
`LT_USERNAME`/`LT_ACCESS_KEY` are added as repo secrets and the
`ENABLE_TESTMUAI_CLOUD_CI` repo variable is set to `true`.

## A few implementation notes

- The site hydrates client-side (it's a Next.js app), so the page objects
  wait for `networkidle` after navigating - without it, typing or clicking
  right after `goto()` can get dropped before React attaches its handlers.
- Dragging the slider is done with a real mouse drag, then a few keyboard
  nudges to land on the exact value - an `<input type="range">` only has
  ~560px spread across 99 steps, so a single mouse move can be a step or
  two off. WebKit also loses keyboard focus on the slider after a drag, so
  focus is re-applied before each key press.
- The empty-form validation message isn't a custom element on this page -
  it's the browser's native `required` field validation, and the wording
  differs per engine (Chromium/Firefox say "Please fill out this field.",
  WebKit says "Fill out this field"). The test checks the field's
  validity state and that the message mentions "fill" rather than
  matching one browser's exact string, so it doesn't break on Firefox or
  WebKit.
- Screenshots, video and trace are captured for every run (not just
  failures) - open a trace with `npx playwright show-trace <file>` to see
  the network and console logs alongside the recording.
