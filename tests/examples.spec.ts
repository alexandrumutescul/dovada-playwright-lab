import { expect, test } from '@playwright/test';
import { labSettings } from '../lab.js';
import { LoginPage } from '../pages/login.page.js';
import { QueuePage } from '../pages/queue.page.js';

test.beforeEach(async ({ page }) => {
  const lab = labSettings();
  const login = new LoginPage(page);
  await login.goto();
  await login.signIn(lab.username, lab.password);
});

test('reviewer signs in and reaches the queue', async ({ page }) => {
  await expect(page.getByTestId('login')).toBeHidden();
  await expect(page.getByTestId('logout')).toBeVisible();
  await new QueuePage(page).expectLoaded();
});

test('queue contains the assigned example case', async ({ page }) => {
  const { caseReference } = labSettings();
  const queue = new QueuePage(page);
  await queue.expectLoaded();
  await expect(queue.row(caseReference)).toBeVisible();
  await expect(queue.row(caseReference).getByRole('link')).toHaveAccessibleName(caseReference);
});

test('reviewer opens case details from its queue row', async ({ page }) => {
  const { caseReference } = labSettings();
  const queue = new QueuePage(page);
  await queue.expectLoaded();
  await queue.openCase(caseReference);
  await expect(page.getByTestId('queue')).toBeHidden();
  await expect(page.getByTestId('document-pane')).toBeVisible();
});
