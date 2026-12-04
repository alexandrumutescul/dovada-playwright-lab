// The setup project: signs in once through the interface, checks that the queue opens, and saves the session for the
// scenarios of the chromium project (tests/support/session.ts).
import { expect, test as setup } from '@playwright/test';
import { LoginPage } from '../pages/login.page.js';
import { QueuePage } from '../pages/queue.page.js';
import { labSettings } from '../support/environment.js';
import { saveSession } from '../support/session.js';

setup('reviewer signs in and the session is saved', async ({ page }) => {
  const lab = labSettings();
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.signIn(lab.username, lab.password);
  await expect(page.getByTestId('login')).toBeHidden();
  await expect(page.getByTestId('logout')).toBeVisible();
  await new QueuePage(page).expectLoaded();
  const entries = await page.evaluate(() => ({ ...window.sessionStorage }));
  // The origin the browser ended on, after any redirect (for example from http:// to https://).
  saveSession({ origin: new URL(page.url()).origin, entries });
});
