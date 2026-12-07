import {it, expect, beforeAll, afterAll, beforeEach, afterEach} from 'vitest';
import {
  launch, login, waitForText, URL, MOBILE, DESKTOP,
} from '../browser.js';

let browser;
let context;
let page;

beforeAll(async () => {
  browser = await launch();
});

afterAll(async () => {
  await browser.close();
});

// A fresh context per test so no session cookie carries over
beforeEach(async () => {
  context = await browser.createBrowserContext();
  page = await context.newPage();
  await page.setViewport(MOBILE);
  await page.goto(URL);
});

afterEach(async () => {
  await context.close();
});

it('Redirects to the login page', async () => {
  await waitForText(page, 'Sign in');
  expect(page.url()).toBe(`${URL}/login`);
});

it('Masks the password as it is typed', async () => {
  await page.waitForSelector('input[name="password"]');
  const type = await page.$eval('input[name="password"]', (e) => e.type);
  expect(type).toBe('password');
});

it('Molly can log in', async () => {
  await login(page, 'molly@books.com', 'mollymember');
  await waitForText(page, 'Welcome, Molly Member');
  expect(page.url()).toBe(`${URL}/`);
});

it('Anna can log in', async () => {
  await login(page, 'anna@books.com', 'annaadmin');
  await waitForText(page, 'Welcome, Anna Admin');
});

it('Rejects a wrong password', async () => {
  await login(page, 'molly@books.com', 'annaadmin');
  await waitForText(page, 'Invalid email or password');
  expect(page.url()).toBe(`${URL}/login`);
});

it('Rejects an unknown member', async () => {
  await login(page, 'nobody@books.com', 'nobody');
  await waitForText(page, 'Invalid email or password');
});

it('Keeps the session across a reload', async () => {
  await login(page, 'molly@books.com', 'mollymember');
  await waitForText(page, 'Welcome, Molly Member');
  await page.reload();
  await waitForText(page, 'Welcome, Molly Member');
});

it('Logs out', async () => {
  await login(page, 'anna@books.com', 'annaadmin');
  await page.waitForSelector('[aria-label="logout"]');
  await page.click('[aria-label="logout"]');
  await waitForText(page, 'Sign in');
  await page.reload();
  await waitForText(page, 'Sign in');
  expect(page.url()).toBe(`${URL}/login`);
});

it('Shows the member name in the toolbar on desktop', async () => {
  await page.setViewport(DESKTOP);
  await login(page, 'molly@books.com', 'mollymember');
  await waitForText(page, 'Welcome, Molly Member');
  const toolbar = await page.$eval('header', (e) => e.innerText);
  expect(toolbar).toContain('Molly Member');
});
