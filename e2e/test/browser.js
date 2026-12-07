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
