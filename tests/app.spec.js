const { test, expect } = require('@playwright/test');

async function resetItems(request) {
  const response = await request.post('/api/items/reset');
  const body = await response.json();

  expect(response.ok()).toBeTruthy();
  expect(body).toEqual([
    { id: 1, name: 'Apples' },
    { id: 2, name: 'Bananas' },
    { id: 3, name: 'Carrots' }
  ]);
}

test.describe('items app', () => {
  test.beforeEach(async ({ request, page }) => {
    await resetItems(request);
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

  test('Show Validation Error For Empty Item', async ({ page }) => {
    const items = page.getByTestId('item-row');

    await page.getByRole('button', { name: 'Add Item' }).click();

    await expect(page.getByRole('alert')).toHaveText('Please enter an item name.');
    await expect(items).toHaveCount(3);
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
    expect(body).toEqual([
      { id: 1, name: 'Apples' },
      { id: 2, name: 'Bananas' },
      { id: 3, name: 'Carrots' }
    ]);
  });

  test('API Rejects Empty Item Names', async ({ request }) => {
    const response = await request.post('/api/items', {
      data: { name: '   ' }
    });
    const body = await response.json();

    expect(response.status()).toBe(400);
    expect(body).toEqual({ error: 'Name is required.' });
  });

  test('Trim New Item Names Before Displaying', async ({ page }) => {
    const items = page.getByTestId('item-row');

    await page.getByPlaceholder('Enter a new item').fill('   Kiwi   ');
    await page.getByRole('button', { name: 'Add Item' }).click();

    await expect(page.getByText('Kiwi')).toBeVisible();
    await expect(items.last()).toHaveText('Kiwi');
  });

  test('Clear New Item Input After Successful Add', async ({ page }) => {
    const itemInput = page.getByPlaceholder('Enter a new item');

    await itemInput.fill('Pears');
    await page.getByRole('button', { name: 'Add Item' }).click();

    await expect(itemInput).toHaveValue('');
  });

  test('Clear Validation Error After Successful Add', async ({ page }) => {
    await page.getByRole('button', { name: 'Add Item' }).click();
    await expect(page.getByRole('alert')).toHaveText('Please enter an item name.');

    await page.getByPlaceholder('Enter a new item').fill('Mango');
    await page.getByRole('button', { name: 'Add Item' }).click();

    await expect(page.getByRole('alert')).toBeEmpty();
    await expect(page.getByText('Mango')).toBeVisible();
  });

  test('Filter Matches Item Names Case Insensitively', async ({ page }) => {
    await page.getByPlaceholder('Search items').fill('BAN');

    await expect(page.getByText('Bananas')).toBeVisible();
    await expect(page.getByText('Apples')).toBeHidden();
    await expect(page.getByText('Carrots')).toBeHidden();
  });

  test('Filter Can Hide Every Item', async ({ page }) => {
    const items = page.getByTestId('item-row');

    await page.getByPlaceholder('Search items').fill('zzz');

    await expect(items).toHaveCount(3);
    await expect(page.getByText('Apples')).toBeHidden();
    await expect(page.getByText('Bananas')).toBeHidden();
    await expect(page.getByText('Carrots')).toBeHidden();
  });

  test('Clearing The Filter Restores The Full Seeded List', async ({ page }) => {
    const items = page.getByTestId('item-row');

    await page.getByPlaceholder('Search items').fill('car');
    await expect(page.getByText('Carrots')).toBeVisible();
    await expect(page.getByText('Apples')).toBeHidden();

    await page.getByPlaceholder('Search items').fill('');

    await expect(items).toHaveCount(3);
    await expect(page.getByText('Apples')).toBeVisible();
    await expect(page.getByText('Bananas')).toBeVisible();
    await expect(page.getByText('Carrots')).toBeVisible();
  });

  test('Added Items Appear At The End Of The List', async ({ page }) => {
    const items = page.getByTestId('item-row');
    const newItemName = 'Dates';

    await page.getByPlaceholder('Enter a new item').fill(newItemName);
    await page.getByRole('button', { name: 'Add Item' }).click();

    await expect(items).toHaveCount(4);
    await expect(items.last()).toHaveText(newItemName);
  });

  test('API Creates Items With Trimmed Names And Incremented IDs', async ({ request }) => {
    const response = await request.post('/api/items', {
      data: { name: '   Eggplant   ' }
    });
    const body = await response.json();

    expect(response.status()).toBe(201);
    expect(body).toEqual({ id: 4, name: 'Eggplant' });
  });

  test('API Rejects Missing Item Names', async ({ request }) => {
    const response = await request.post('/api/items', {
      data: {}
    });
    const body = await response.json();

    expect(response.status()).toBe(400);
    expect(body).toEqual({ error: 'Name is required.' });
  });

  test('Unknown Routes Render The App Shell', async ({ page }) => {
    await page.goto('/inventory/unknown-route');

    await expect(page).toHaveTitle('Items Demo');
    await expect(page.getByRole('heading', { name: 'Inventory Items' })).toBeVisible();
    await expect(page.getByTestId('item-row')).toHaveCount(3);
  });
});