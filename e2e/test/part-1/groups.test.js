import {beforeEach, expect, it} from 'vitest';
import {DESKTOP, URL, login, usePage, waitForText} from '../browser.js';

const session = usePage();
let page;

beforeEach(() => {
  page = session.page;
});

const molly = ['molly@books.com', 'mollymember'];
const anna = ['anna@books.com', 'annaadmin'];
const sam = ['sam@books.com', 'samslug'];
const MOLLYS = ['Late Night Coders', 'Paperback Exchange', 'Trail Walkers'];
const GROUP_URL = new RegExp(`^${URL}/groups/[0-9a-f-]{36}$`);

const click = async (selector) => {
  await (await page.waitForSelector(selector)).click();
};

const texts = (selector) => page.$$eval(selector,
    (elements) => elements.map((e) => e.innerText));

const showGroups = async (credentials) => {
  await login(page, ...credentials);
  await click('[role="tab"]::-p-text(Groups)');
  await page.waitForSelector('main nav a');
  return texts('main nav a');
};

const openGroup = async (name) => {
  await click(`main nav a::-p-text(${name})`);
  await page.waitForFunction((n) =>
    document.querySelector('main h2').innerText === n, {}, name);
  await page.waitForSelector('main article');
  return texts('main article');
};

it('Lists the groups a member belongs to', async () => {
  const groups = await showGroups(molly);
  expect(page.url()).toBe(`${URL}/groups`);
  expect(groups).toHaveLength(3);
  MOLLYS.forEach((name, i) => expect(groups[i]).toContain(name));
});

it('Shows only a group\'s posts at its own deep link', async () => {
  await showGroups(molly);
  const posts = await openGroup('Trail Walkers');
  expect(page.url()).toMatch(GROUP_URL);
  expect(posts).toHaveLength(4);
  posts.forEach((post) => expect(post).toContain('Trail Walkers'));
});

it('Has at least four posts in each of Anna\'s groups', async () => {
  const groups = await showGroups(anna);
  expect(groups).toHaveLength(3);
  for (const name of MOLLYS) {
    await click('[role="tab"]::-p-text(Groups)');
    expect((await openGroup(name)).length).toBeGreaterThanOrEqual(4);
  }
});

it('Opens a group from a deep link after logging in', async () => {
  await showGroups(molly);
  await openGroup('Paperback Exchange');
  const link = page.url();
  await click('[aria-label="logout"]');
  await page.goto(link);
  await login(page, ...molly);
  await waitForText(page, 'second book of the series');
  expect(page.url()).toBe(link);
});

it('Refuses a group the member does not belong to', async () => {
  await showGroups(sam);
  await openGroup('Garden Plot Crew');
  const link = page.url();
  await click('[aria-label="logout"]');
  await page.goto(link);
  await login(page, ...molly);
  await waitForText(page, 'You are not a member of this group');
  expect(page.url()).toBe(link);
  expect(await page.$('main article')).toBeNull();
});

it('Shows group posts in the feed with a link to their group', async () => {
  await login(page, ...molly);
  await click('article a::-p-text(Late Night Coders)');
  await page.waitForFunction(() =>
    document.querySelector('main h2').innerText === 'Late Night Coders');
  expect(page.url()).toMatch(GROUP_URL);
});

it('Returns to every post from the navigation bar', async () => {
  await showGroups(molly);
  await openGroup('Trail Walkers');
  await click('[role="tab"]::-p-text(Home)');
  await waitForText(page, 'Welcome, Molly Member');
  expect(page.url()).toBe(`${URL}/`);
});

it('Lists groups beside the posts on desktop', async () => {
  await page.setViewport(DESKTOP);
  await login(page, ...molly);
  await page.waitForSelector('aside nav a');
  const aside = await (await page.$('aside')).boundingBox();
  const post = await (await page.waitForSelector('article')).boundingBox();
  expect(aside.x + aside.width).toBeLessThan(post.x);
  await click('aside nav a::-p-text(Paperback Exchange)');
  const selected = await page.waitForSelector('aside nav a.Mui-selected');
  expect(await selected.evaluate((e) => e.innerText))
      .toContain('Paperback Exchange');
  expect(page.url()).toMatch(GROUP_URL);
});

it('Hides the group sidebar on mobile', async () => {
  await login(page, ...molly);
  await page.waitForSelector('article');
  expect(await (await page.$('aside')).boundingBox()).toBeNull();
});
