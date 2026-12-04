import { expect, type Page } from '@playwright/test';

export class LoginPage {
  constructor(readonly page: Page) {}

  async goto() {
    await this.page.goto('/login');
    await expect(this.page.getByTestId('login')).toBeVisible();
    await this.page.getByTestId('language-en').click();
    await expect(this.page.locator('html')).toHaveAttribute('lang', 'en');
    await this.page.getByTestId('language-ro').click();
    await expect(this.page.locator('html')).toHaveAttribute('lang', 'ro');
  }

  async signIn(username: string, password: string) {
    const form = this.page.getByTestId('login');
    await form.getByTestId('login-username').fill(username);
    await form.getByTestId('login-password').fill(password);
    await form.getByTestId('login-submit').click();
    await expect(this.page.getByTestId('queue')).toBeVisible();
  }
}
