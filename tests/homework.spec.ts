import { test, expect } from '@playwright/test';

test('homework practice', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle('Items Demo');
  await expect(page).toHaveURL('http://127.0.0.1:3000/');
  await expect(page.getByRole('heading', { name: 'Inventory Items' })).toBeVisible();
});