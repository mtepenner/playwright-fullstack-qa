# Playwright Homework Guide

This repository is a minimal full-stack Playwright practice app.

- The backend API is served by `server.js`.
- The frontend is served from `public/index.html`.
- The homework practice test is in `tests/homework.spec.ts`.

## Prerequisites

- Node.js installed
- `npm` available in your terminal
- `make` available in your terminal

## Install Dependencies

```sh
make install
```

## Start The App

This project serves both the frontend and backend from the same Express server.

```sh
make up
```

The app will be available at `http://127.0.0.1:3000`.

## Homework Checklist

### 1. Create a `.spec.ts` test file

Use `tests/homework.spec.ts`.

### 2. Import `test` and `expect`

The file should start like this:

```ts
import { test, expect } from '@playwright/test';
```

### 3. Create a basic `test()`

Use a single Playwright test block:

```ts
test('homework practice', async ({ page }) => {
  // test steps go here
});
```

### 4. Navigate using `page.goto()`

Because `playwright.config.js` already defines `baseURL`, navigate with:

```ts
await page.goto('/');
```

### 5. Write a title assertion

This app uses the page title `Items Demo`:

```ts
await expect(page).toHaveTitle('Items Demo');
```

### 6. Write a URL assertion

Assert that the browser is on the local app URL:

```ts
await expect(page).toHaveURL('http://127.0.0.1:3000/');
```

### 7. Write a basic visibility assertion

Assert that the main heading is visible:

```ts
await expect(page.getByRole('heading', { name: 'Inventory Items' })).toBeVisible();
```

## Run Tests Headed

Run the homework test with a visible browser:

```sh
make homework
```

Or run any one spec headed:

```sh
make test-file-headed SPEC=tests/homework.spec.ts
```

## Launch UI Mode

Open the Playwright UI runner:

```sh
make test-ui
```

## Intentionally Break A Test And Understand The Failure

Edit `tests/homework.spec.ts` and temporarily change the title assertion to something incorrect:

```ts
await expect(page).toHaveTitle('Broken Title');
```

Then run:

```sh
make test-file SPEC=tests/homework.spec.ts
```

You should see a failure similar to:

- Expected: `Broken Title`
- Received: `Items Demo`
- The exact failing line in the test file

This is useful because Playwright shows what value it expected, what value it actually found, and where the failed assertion lives.

After reviewing the failure, restore the correct assertion:

```ts
await expect(page).toHaveTitle('Items Demo');
```

Then rerun:

```sh
make test-file SPEC=tests/homework.spec.ts
```

## Useful Commands

```sh
make help
make up
make test
make test-headed
make test-ui
make test-file SPEC=tests/homework.spec.ts
make test-file-headed SPEC=tests/homework.spec.ts
make homework
```