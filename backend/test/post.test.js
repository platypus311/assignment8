import {it, expect, describe} from 'vitest';
import {api, molly, anna, sessionCookie} from './session.js';

const feed = async (credentials) => {
  const cookie = await sessionCookie(credentials);
  return api.request.get('/api/v0/posts').set('Cookie', cookie);
};

const contents = (res) => res.body.map((p) => p.content);

describe('GET /posts', () => {
  it('rejects a request without a cookie', async () => {
    const res = await api.request.get('/api/v0/posts');
    expect(res.status).toBe(401);
  });

  it('returns posts with their author and time', async () => {
    const res = await feed(molly);
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThan(3);
    const post = res.body[0];
    expect(Object.keys(post).sort())
        .toEqual(['author', 'content', 'id', 'posted']);
    expect(post.author).toEqual({name: 'Sam Slug'});
    expect(post.content).toMatch(/banana slug/);
  });

  it('sorts posts most recent first', async () => {
    const res = await feed(molly);
    const times = res.body.map((p) => p.posted);
    expect(times).toEqual([...times].sort().reverse());
  });

  it('includes the member\'s own private posts', async () => {
    const res = await feed(molly);
    expect(contents(res)).toContainEqual(
        expect.stringMatching(/overdue library books/));
  });

  it('hides other members\' private posts', async () => {
    const res = await feed(molly);
    expect(contents(res)).not.toContainEqual(
        expect.stringMatching(/Draft announcement/));
  });

  it('shows each member a different set of private posts', async () => {
    const res = await feed(anna);
    expect(contents(res)).toContainEqual(
        expect.stringMatching(/Draft announcement/));
    expect(contents(res)).not.toContainEqual(
        expect.stringMatching(/overdue library books/));
  });
});
