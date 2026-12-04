# Dovadă Playwright lab

<!-- Provenance: copied on 2026-12-04 from the Dovadă teaching edition's Playwright starter (dovada-web-app, starters/playwright, commit 04f54cd8), its README translated from Romanian; changed for npm, for the hosted team instances and for settings without defaults. -->

A TypeScript project for automating the interface of the Dovadă teaching edition. Use only your team's instance and
your own seat account. The project holds its own configuration, dependencies and tests, and the tests talk to the
instance only through the browser.

## 1. Setup and installation

You need Node 24. The project pins Playwright 1.63.0 and TypeScript 6.0.3 in `package.json`, and its
`package-lock.json` fixes every other version. From this folder:

```sh
npm ci
npx playwright install chromium
npm run typecheck
npm run test:list
```

Installing needs access to the npm registry and to Playwright's browser download. Keep `package-lock.json` as it is:
`npm ci` installs exactly what it lists. On Windows, if PowerShell refuses to run `npm` or `npx` because of its
execution policy, use `npm.cmd` and `npx.cmd` instead.

## 2. Your instance, account and environment variables

Your team's hand-out gives you the instance's address; your seat account and its password are the ones you received for
your seat. The tests read four settings from the environment, and none has a default:

| Variable         | What to set                                                                               |
| ---------------- | ----------------------------------------------------------------------------------------- |
| `BASE_URL`       | Your team's instance address, without `/login`, for example `https://<your-team-address>` |
| `LAB_USERNAME`   | Your seat's reviewer account (the one without `.intake`)                                  |
| `LAB_PASSWORD`   | Your seat password                                                                        |
| `CASE_REFERENCE` | Your copy of case TS-IC-15, as your queue shows it: `TS-IC-15-<your seat>`                |
| `CI`             | Leave unset; when set to a non-empty value, tests marked `.only` are refused              |

The variables are read from the process environment; `.env` files are not loaded. Type the password at a hidden
prompt, so that it stays out of your code, your shell history and your Git commits. The tests still type it into the
sign-in form, so a trace or an HTML report of a run can contain it (section 5):

```sh
# macOS and Linux (bash or zsh)
export BASE_URL='https://<your-team-address>'
export LAB_USERNAME='<your seat account>'
export CASE_REFERENCE='TS-IC-15-<your seat>'
IFS= read -rs LAB_PASSWORD && export LAB_PASSWORD
```

```powershell
# Windows PowerShell 5.1 or PowerShell 7
$env:BASE_URL = 'https://<your-team-address>'
$env:LAB_USERNAME = '<your seat account>'
$env:CASE_REFERENCE = 'TS-IC-15-<your seat>'
$secret = Read-Host 'Seat password' -AsSecureString
$env:LAB_PASSWORD = [System.Net.NetworkCredential]::new('', $secret).Password
```

Then, from this folder:

```sh
npm run test:examples
npm run test:examples -- --headed
npm test
```

`npm run test:list` finds six tests: three runnable examples and three empty exercises marked `fixme`. It needs none of
the four settings, prints the list in the terminal without starting a browser, and does not replace the previous HTML
report. `test:examples` runs only the examples. `test` runs the exercises too; until you implement them they are
reported as skipped, and a skipped test is not a passed check. Without one of the four settings, each of the three
examples fails at its start and names the settings that are missing.

The examples sign in, check that your case copy is in your queue and open its details. They do not start a review or
processing and do not submit a decision. Before signing in they switch the interface to EN and back to RO. They run one
at a time, with no automatic retries. Each test gets a new browser context; a new context does not reset the data on
the server.

## 3. Writing a test

`pages/login.page.ts` and `pages/queue.page.ts` group interactions that repeat. `tests/examples.spec.ts` shows the
preparation kept apart from the check of the result. Add `*.spec.ts` files in `tests/`, import `test` and `expect` from
`@playwright/test`, and use the page objects where they fit. Local TypeScript imports end in `.js`.

Before running a test, set its precondition and its expected result from the specification you were given. Choose
locators by role, label or the public `data-testid` contract, limited to the relevant area. Identify a case by its
reference, not by its position in a table. Check that a locator is unique, and justify any dependency on text and
language. A stable identifier finds a control; it does not prove that the text shown is correct.

Use Playwright's assertions that retry by themselves, for example `await expect(locator).toBeVisible()`. A successful
click does not replace the check of the postcondition. To follow an HTTP response, register the wait before the action
that produces it, then check the visible result. Do not use fixed pauses or `networkidle` to infer that an operation has
finished.

The configuration gives a test 90 seconds, an assertion or an action 10 seconds, and a navigation 15 seconds. The
processing exercise (W7-3) needs an explicit wait for the result, of at most 60 seconds, inside the test's limit. Keep
the failure when the condition does not appear; never turn an expired wait into a passed or skipped test.

## 4. The exercises of the Playwright lab sheet

Use the Playwright lab sheet your instructor hands out with this project. `tests/exercises.spec.ts` holds only the
titles; implement each body and replace `test.fixme` with `test` once you have designed it.

1. **W7-1:** queue → review → a synthetic human decision, with explicit preconditions and a check of the persisted
   state. The outcome, the amount and the justification are yours to choose, as the scenario and your assigned role
   allow; your reviewer account's decision limit applies.
2. **W7-2:** selecting a PDF document, checking its page and a quote through the text layer, with evidence of where it
   is. The page's raster is a canvas; the selectable text is in the region `data-testid="pdf-text-layer"`. An image-only
   PDF may have no embedded text. Repeat the document selection in RO and in EN, then on a second case in both
   languages, as the lab sheet says, with the same selection logic, and record each document's data. This exercise only
   reads: use your copies of TS-IC-15 and TS-IC-16.
3. **W7-3:** pressing "Run processing" ("Rulează procesarea") and waiting for the observable result, with a time limit,
   reporting success, an error and an expired wait separately.

On your team's instance you cannot reset your case copies or get new ones, so plan which copy each run uses and record
it:

- A decision changes the data on the server and is final for that copy; a second decision on it is refused. Give each
  run of W7-1 its own copy.
- Processing creates a run on the copy it starts on, and changing the documents needs a new run. Run W7-3 on a copy in
  the `ready` state that you do not need for W7-1.
- Do not add administrative resets to your tests. Record the probes whose preparation you could not obtain.

## 5. Evidence and report

On a failure the configuration keeps the trace in `test-results/`, and a screenshot where the test had opened a page;
the HTML report is in `playwright-report/`. The trace is recorded on the first attempt, not only on a retry. To open the
evidence locally:

```sh
npm run report
npx playwright show-trace "test-results/REPLACE-WITH-THE-FOLDER-PLAYWRIGHT-PRINTS/trace.zip"
```

Replace the folder in that path with the one Playwright prints. To keep a screenshot of a passing step as well, a test body can take
`testInfo` as its second argument and attach a screenshot:

```ts
await testInfo.attach('queue', {
  body: await page.screenshot({ fullPage: true }),
  contentType: 'image/png',
});
```

Save the evidence of a run before the next one, in a separate folder for each report: Playwright may replace the
previous output. Include the command, the versions of the application and of the browser, the role, the case, the
language, the preparation, the test and the failed assertion, the expected result with its oracle, and the observed
result. Keep the whole log and the numbers of passed, failed and skipped tests. Traces, and the HTML report that
holds them, can contain passwords and tokens in requests, responses or the page: keep the originals locally with limited
access, hand in only evidence you have checked and cleaned of secrets and of other teams' data, and never publish a raw
trace or report.
