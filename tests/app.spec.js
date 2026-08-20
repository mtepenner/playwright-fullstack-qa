const { test, expect } = require('@playwright/test');

test.describe('items app', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('Load Page', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Inventory Items' })).toBeVisible();

    const items = page.getByTestId('item-row');
    await expect(page.getByText('Apples')).toBeVisible();
    await expect(page.getByText('Bananas')).toBeVisible();
    await expect(page.getByText('Carrots')).toBeVisible();

    expect(await items.count()).toBeGreaterThanOrEqual(3);
  });

  test('Add New Item', async ({ page }) => {
    const newItemName = `Dragonfruit ${Date.now()}`;

    await page.getByPlaceholder('Enter a new item').fill(newItemName);
    await page.getByRole('button', { name: 'Add Item' }).click();

    await expect(page.getByText(newItemName)).toBeVisible();
  });

  test('Show Validation Error For Empty Item', async ({ page }) => {
    const items = page.getByTestId('item-row');
    const initialCount = await items.count();

    await page.getByRole('button', { name: 'Add Item' }).click();

    await expect(page.getByRole('alert')).toHaveText('Please enter an item name.');
    await expect(items).toHaveCount(initialCount);
  });

  test('Filter Items', async ({ page }) => {
    await page.getByPlaceholder('Search items').fill('app');

    await expect(page.getByText('Apples')).toBeVisible();
    await expect(page.getByText('Bananas')).toBeHidden();
    await expect(page.getByText('Carrots')).toBeHidden();
  });

  test('New Item Respects Active Filter', async ({ page }) => {
    const newItemName = `Dragonfruit ${Date.now()}`;

    await page.getByPlaceholder('Search items').fill('dragon');
    await page.getByPlaceholder('Enter a new item').fill(newItemName);
    await page.getByRole('button', { name: 'Add Item' }).click();

    await expect(page.getByText(newItemName)).toBeVisible();
    await expect(page.getByText('Apples')).toBeHidden();
    await expect(page.getByRole('alert')).toBeEmpty();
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

  test('API Rejects Empty Item Names', async ({ request }) => {
    const response = await request.post('/api/items', {
      data: { name: '   ' }
    });
    const body = await response.json();

    expect(response.status()).toBe(400);
    expect(body).toEqual({ error: 'Name is required.' });
  });
});