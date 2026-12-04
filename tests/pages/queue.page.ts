import { expect, type Page } from '@playwright/test';

export class QueuePage {
  constructor(readonly page: Page) {}

  get root() {
    return this.page.getByTestId('queue');
  }

  // A signed-in reviewer lands on the queue at the instance's root.
  async goto() {
    await this.page.goto('/');
    await expect(this.root).toBeVisible();
  }

  row(reference: string) {
    return this.root.getByTestId(`queue-row-${reference}`);
  }

  async expectLoaded() {
    await expect(this.root.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(this.root.getByRole('table')).toBeVisible();
    await expect(this.root.getByRole('status')).toBeHidden();
    await expect(this.root.getByTestId('problem')).toBeHidden();
  }

  async openCase(reference: string) {
    await this.row(reference).getByRole('link').click();
    await expect(
      this.page.getByTestId('case-header').getByRole('heading', { name: reference, exact: true }),
    ).toBeVisible();
  }
}
