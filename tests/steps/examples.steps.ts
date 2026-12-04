// Step definitions of tests/features/examples.feature. Each step receives the fixtures of tests/fixtures/fixtures.ts.
import { expect } from '@playwright/test';
import { Given, Then, When } from '../fixtures/fixtures.js';

Given('I open my queue', async ({ queuePage }) => {
  await queuePage.goto();
});

Then('the queue is loaded', async ({ queuePage }) => {
  await queuePage.expectLoaded();
});

Then('the sign-out control is visible', async ({ page }) => {
  await expect(page.getByTestId('logout')).toBeVisible();
});

Then('my example case copy is listed in the queue', async ({ queuePage, lab }) => {
  await expect(queuePage.row(lab.caseReference)).toBeVisible();
  await expect(queuePage.row(lab.caseReference).getByRole('link')).toHaveAccessibleName(
    lab.caseReference,
  );
});

When('I open my example case copy from its queue row', async ({ queuePage, lab }) => {
  await queuePage.openCase(lab.caseReference);
});

Then('the case details show the document pane', async ({ page }) => {
  await expect(page.getByTestId('queue')).toBeHidden();
  await expect(page.getByTestId('document-pane')).toBeVisible();
});
