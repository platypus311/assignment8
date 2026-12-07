import {beforeAll, afterAll, beforeEach, afterEach} from 'vitest';
import puppeteer from 'puppeteer';

export const URL = 'http://localhost:3000';

export const MOBILE = {width: 390, height: 844};
export const DESKTOP = {width: 1280, height: 800};

/**
 * @returns {Promise<object>} a headless browser
 */
export function launch() {
  return puppeteer.launch({headless: true, args: ['--no-sandbox']});
}

/**
 * @param {object} page puppeteer page
 * @param {string} text text expected somewhere on the page
 * @returns {Promise<void>} resolves once the text is visible
 */
export async function waitForText(page, text) {
  await page.waitForFunction(
      (t) => document.body.innerText.includes(t), {}, text);
}

/**
 * @param {object} page puppeteer page
 * @param {string} email email to type
 * @param {string} password password to type
 */
export async function login(page, email, password) {
  await page.waitForSelector('input[name="email"]');
  await page.type('input[name="email"]', email);
  await page.type('input[name="password"]', password);
  await page.click('button[type="submit"]');
}

/**
 * Registers hooks giving each test a fresh browser context, so no
 * session cookie carries over, opened at the app on a phone sized page.
 * @returns {{page: object}} holder whose page is set before each test
 */
export function usePage() {
  const holder = {page: undefined};
  let browser;
  let context;
  beforeAll(async () => {
    browser = await launch();
  });
  afterAll(async () => {
    await browser.close();
  });
  beforeEach(async () => {
    context = await browser.createBrowserContext();
    holder.page = await context.newPage();
    await holder.page.setViewport(MOBILE);
    await holder.page.goto(URL);
  });
  afterEach(async () => {
    await context.close();
  });
  return holder;
}
