const { test, expect } = require('@playwright/test');

test.describe('items app', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('Load Page', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Inventory Items' })).toBeVisible();

    const items = page.getByTestId('item-row');
    await expect(items).toHaveCount(3);
    await expect(page.getByText('Apples')).toBeVisible();
    await expect(page.getByText('Bananas')).toBeVisible();
    await expect(page.getByText('Carrots')).toBeVisible();
  });

  test('Add New Item', async ({ page }) => {
    const newItemName = `Dragonfruit ${Date.now()}`;

    await page.getByPlaceholder('Enter a new item').fill(newItemName);
    await page.getByRole('button', { name: 'Add Item' }).click();

    await expect(page.getByText(newItemName)).toBeVisible();
  });

  test('Filter Items', async ({ page }) => {
    await page.getByPlaceholder('Search items').fill('app');

    await expect(page.getByText('Apples')).toBeVisible();
    await expect(page.getByText('Bananas')).toBeHidden();
    await expect(page.getByText('Carrots')).toBeHidden();
  });

  test('API Direct Test', async ({ request }) => {
    const response = await request.get('/api/items');

    await expect(response.ok()).toBeTruthy();

    const body = await response.json();

    expect(Array.isArray(body)).toBeTruthy();
    expect(body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: 'Apples' }),
        expect.objectContaining({ name: 'Bananas' }),
        expect.objectContaining({ name: 'Carrots' })
      ])
    );
  });
});