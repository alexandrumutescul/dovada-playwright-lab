// The test instance of the scenarios: Playwright's own fixtures, your settings, the saved session and the page
// objects, bound to Given/When/Then. Step files import { Given, When, Then } from here and receive the fixtures as
// the first argument.
//
// Naming contract: tests/pages/<name>.page.ts exports `class <Name>Page`, exposed here as the `<name>Page` fixture.
import { createBdd, test as base } from 'playwright-bdd';
import { LoginPage } from '../pages/login.page.js';
import { QueuePage } from '../pages/queue.page.js';
import { labSettings, type LabSettings } from '../support/environment.js';
import { readSavedSession, restoreSession } from '../support/session.js';

export interface LabFixtures {
  lab: LabSettings;
  loginPage: LoginPage;
  queuePage: QueuePage;
}

export const test = base.extend<LabFixtures>({
  lab: async ({}, use) => {
    await use(labSettings());
  },
  // Every page of a scenario opens signed in: the session the setup project saved is put back before it loads.
  context: async ({ context }, use) => {
    await context.addInitScript(restoreSession, readSavedSession());
    await use(context);
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  queuePage: async ({ page }, use) => {
    await use(new QueuePage(page));
  },
});

export const { Given, When, Then } = createBdd(test);
