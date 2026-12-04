# Dovadă Playwright lab

<!-- Provenance: started on 2026-12-04 from the Dovadă teaching edition's Playwright starter (dovada-web-app, starters/playwright, commit 04f54cd8), its README translated from Romanian; rebuilt the same day as a Playwright-BDD project for npm, for the hosted team instances, with settings from .env and without defaults. -->

A TypeScript project for automating the interface of the Dovadă teaching edition with Playwright and Playwright-BDD:
scenarios in Gherkin, step definitions in TypeScript, page objects for the screens. Use only your team's instance and
your own seat account. The project holds its own configuration, dependencies and tests, and the tests talk to the
instance only through the browser.

## 1. Setup and installation

You need Node 24 (`.nvmrc`). `package.json` pins every tool to one version, among them Playwright 1.63.0,
Playwright-BDD 9.2.1 and TypeScript 6.0.3, and `package-lock.json` fixes the rest. From this folder:

```sh
npm ci
npx playwright install chromium
npm run validate
npm run test:list
```

Installing needs access to the npm registry and to Playwright's browser download. Keep `package-lock.json` as it is:
`npm ci` installs exactly what it lists. In a Git clone, `npm ci` also installs two Git hooks (husky): before each
commit, Prettier formats the TypeScript, JavaScript, JSON and Markdown files you staged and ESLint fixes the TypeScript
and JavaScript ones; and your commit message must follow the Conventional Commits form, for example
`test: add the W7-2 scenario`. In a folder that is not a Git repository the hooks are left out. On Windows,
if PowerShell refuses to run `npm` or `npx` because of its execution policy, use `npm.cmd` and `npx.cmd` instead.

## 2. Your instance, account and settings

Your team's hand-out gives you the instance's address; your seat account and its password are the ones you received for
your seat. Copy `.env.example` to `.env` (`cp .env.example .env`; on Windows `copy .env.example .env`) and replace each
value. The tests read four settings, and none has a default:

| Setting          | What to set                                                                               |
| ---------------- | ----------------------------------------------------------------------------------------- |
| `BASE_URL`       | Your team's instance address, without `/login`, for example `https://<your team address>` |
| `LAB_USERNAME`   | Your seat's reviewer account (the one without `.intake`)                                  |
| `LAB_PASSWORD`   | Your seat password                                                                        |
| `CASE_REFERENCE` | Your copy of case TS-IC-15, as your queue shows it: `TS-IC-15-<your seat>`                |

`CI` is optional: leave it unset; when set to a non-empty value, tests marked `.only` are refused.

Git ignores `.env`, so your password stays out of your commits; keep the file on your own machine. A variable set in
your shell's environment takes precedence over the same line in `.env`. The tests type the password into the sign-in
form, so a trace or an HTML report of a run can contain it (section 5). A value left empty, or still holding a
placeholder such as `<your seat>`, counts as unset. Put a password in single quotes if it holds a `#` or begins or ends
with a space, for example `LAB_PASSWORD='my#pass'`: unquoted, `#` starts a comment and the spaces are dropped.

Then, from this folder:

```sh
npm run test:examples
npm run test:examples -- --headed
npm test
```

In the UI mode (`npm run test:ui`) Playwright does not run the setup project by itself: tick `setup` in the projects
filter and run it first, and again after you change a setting or after your session expires.

`npm run test:list` generates the tests from the feature files and finds seven: the sign-in of the setup project, the
three examples and the three exercises. It needs none of the settings, prints the list in the terminal without starting
a browser, and does not replace the previous HTML report. `test:examples` runs the setup and the examples (their tag is
`@example`). `test` runs the exercises too; until you write them they are reported as skipped, and a skipped test is not
a passed check. Without one of the four settings the setup fails, names the settings that are missing, and nothing else
runs.

The setup project signs in once: it switches the interface to EN and back to RO, signs in, checks that the queue opens,
and saves the signed-in session in `.auth/session.json`, which Git ignores and which holds your session's tokens. Every
scenario then starts with that session in a new browser context. The examples check that your case copy is in your
queue and open its details. They do not start a review or processing and do not submit a decision. The tests run one at
a time, with no automatic retries. A new context does not reset the data on the server.

`npm run validate` checks the formatting (Prettier), the code (ESLint, with Playwright's recommended rules on the steps
and the setup) and the types (TypeScript); `npm run format` and `npm run lint:fix` fix what they can.

## 3. Writing a scenario

The project's folders:

| Path              | What it holds                                                                                     |
| ----------------- | ------------------------------------------------------------------------------------------------- |
| `tests/features/` | the scenarios, in Gherkin: `examples.feature` and `exercises.feature`                             |
| `tests/steps/`    | the step definitions, one file per feature                                                        |
| `tests/pages/`    | the page objects: `<name>.page.ts` exports `class <Name>Page`                                     |
| `tests/fixtures/` | `fixtures.ts`: your settings, the saved session and the page objects as fixtures (`<name>Page`)   |
| `tests/setup/`    | `auth.setup.ts`, the setup project that signs in once                                             |
| `tests/support/`  | `environment.ts` (the settings) and `session.ts` (saving and restoring the session)               |
| `.features-gen/`  | the Playwright tests that `bddgen` generates from the features; never edit them, Git ignores them |

Write the scenario's steps in its feature file first, as the lab sheet describes the behaviour, then their definitions
in `tests/steps/`. A step file imports `Given`, `When` and `Then` from `tests/fixtures/fixtures.ts`; each step receives
the fixtures as its first argument: Playwright's `page`, your settings as `lab`, and the page objects such as
`queuePage`. A new screen gets its page object in `tests/pages/` and its fixture in `fixtures.ts`. `bddgen` fails when a
step has no definition. Local TypeScript imports end in `.js`.

Before running a scenario, set its precondition and its expected result from the specification you were given. Choose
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

Use the Playwright lab sheet your instructor hands out with this project. In `tests/features/exercises.feature` each
exercise is a scenario with one placeholder step, which marks it as fixme; replace the placeholder with the exercise's
steps once you have designed them.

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
- Processing creates a run on the copy it starts on, and changing the documents needs a new run. Keep a copy in the
  `ready` state for W7-3 alone, apart from every copy a run of W7-1 uses.
- Do not add administrative resets to your tests. Record the probes whose preparation you could not obtain.

## 5. Evidence and report

On a failure the configuration keeps the trace in `test-results/`, and a screenshot where the test had opened a page;
the HTML report is in `playwright-report/`. The trace is recorded on the first attempt, not only on a retry. To open the
evidence locally:

```sh
npm run report
npx playwright show-trace "test-results/REPLACE-WITH-THE-FOLDER-PLAYWRIGHT-PRINTS/trace.zip"
```

Replace the folder in that path with the one Playwright prints. To keep a screenshot of a passing step as well, a step
can take `$testInfo` from its fixtures and attach one; for example, the definition of `the queue is loaded` in
`tests/steps/examples.steps.ts` could become (replace it there: a second definition of the same step makes the steps
ambiguous):

```ts
Then('the queue is loaded', async ({ queuePage, page, $testInfo }) => {
  await queuePage.expectLoaded();
  await $testInfo.attach('queue', {
    body: await page.screenshot({ fullPage: true }),
    contentType: 'image/png',
  });
});
```

Save the evidence of a run before the next one, in a separate folder for each report: Playwright may replace the
previous output. Include the command, the versions of the application and of the browser, the role, the case, the
language, the preparation, the scenario and the failed assertion, the expected result with its oracle, and the observed
result. Keep the whole log and the numbers of passed, failed and skipped tests. Traces, and the HTML report that holds
them, can contain passwords and tokens in requests, responses or the page: keep the originals locally with limited
access, hand in only evidence you have checked and cleaned of secrets and of other teams' data, and never publish a raw
trace or report.
