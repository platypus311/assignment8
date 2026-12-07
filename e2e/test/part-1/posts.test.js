import {it, expect, beforeEach} from 'vitest';
import {login, waitForText, usePage, DESKTOP} from '../browser.js';

const browser = usePage();
let page;

beforeEach(() => {
  page = browser.page;
});

const posts = () => page.$$eval('article',
    (cards) => cards.map((card) => card.innerText));

const showFeed = async (email, password) => {
  await login(page, email, password);
  await page.waitForSelector('article');
  return posts();
};

it('Shows the feed after logging in, newest first', async () => {
  const feed = await showFeed('molly@books.com', 'mollymember');
  expect(feed.length).toBeGreaterThan(3);
  expect(feed[0]).toContain('Sam Slug');
  expect(feed[0]).toContain('banana slug');
  expect(feed[feed.length - 1]).toContain('meadow trail');
});

it('Shows a member their own private posts', async () => {
  const feed = (await showFeed('molly@books.com', 'mollymember')).join();
  expect(feed).toContain('overdue library books');
  expect(feed).not.toContain('Draft announcement');
});

it('Hides private posts from other members', async () => {
  const feed = (await showFeed('anna@books.com', 'annaadmin')).join();
  expect(feed).toContain('Draft announcement');
  expect(feed).not.toContain('overdue library books');
});

it('Expands a long post with See more', async () => {
  await showFeed('molly@books.com', 'mollymember');
  expect((await posts()).join()).not.toContain('side entrance');
  const more = await page.waitForSelector('::-p-text(See more)');
  await more.click();
  await waitForText(page, 'side entrance');
});

it('Lays the feed out in a centred column on desktop', async () => {
  await page.setViewport(DESKTOP);
  await showFeed('molly@books.com', 'mollymember');
  const box = await (await page.$('article')).boundingBox();
  expect(box.width).toBeLessThan(DESKTOP.width / 2);
  expect(box.x).toBeGreaterThan(DESKTOP.width / 4);
});

it('Fills the screen width on mobile', async () => {
  await showFeed('molly@books.com', 'mollymember');
  const box = await (await page.$('article')).boundingBox();
  expect(box.width).toBeGreaterThan(350);
});
