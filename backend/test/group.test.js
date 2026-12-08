import {it, expect, describe} from 'vitest';
import {api, molly, anna, sessionCookie, newestFirst} from './session.js';

const get = async (credentials, path) => {
  const cookie = await sessionCookie(credentials);
  return api.request.get(`/api/v0/${path}`).set('Cookie', cookie);
};

const names = (res) => res.body.map((g) => g.name);

const groupId = async (credentials, name) => {
  const res = await get(credentials, 'groups');
  return res.body.find((g) => g.name === name).id;
};

const sam = {email: 'sam@books.com', password: 'samslug'};

describe('GET /groups', () => {
  it('rejects a request without a cookie', async () => {
    const res = await api.request.get('/api/v0/groups');
    expect(res.status).toBe(401);
  });

  it('lists the groups a member belongs to, by name', async () => {
    const res = await get(molly, 'groups');
    expect(res.status).toBe(200);
    expect(names(res)).toEqual(
        ['Late Night Coders', 'Paperback Exchange', 'Trail Walkers']);
    expect(Object.keys(res.body[0]).sort())
        .toEqual(['description', 'id', 'name']);
  });

  it('lists a different set of groups for another member', async () => {
    const res = await get(sam, 'groups');
    expect(names(res)).toEqual(['Garden Plot Crew', 'Trail Walkers']);
  });
});

describe('GET /groups/{id}/posts', () => {
  it('rejects a request without a cookie', async () => {
    const id = await groupId(molly, 'Trail Walkers');
    const res = await api.request.get(`/api/v0/groups/${id}/posts`);
    expect(res.status).toBe(401);
  });

  it('returns only the group\'s posts, most recent first', async () => {
    const id = await groupId(anna, 'Paperback Exchange');
    const res = await get(anna, `groups/${id}/posts`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(4);
    res.body.forEach((p) =>
      expect(p.group).toEqual({id, name: 'Paperback Exchange'}));
    expect(newestFirst(res.body)).toBe(true);
  });

  it('rejects a member who does not belong to the group', async () => {
    const id = await groupId(sam, 'Garden Plot Crew');
    const res = await get(molly, `groups/${id}/posts`);
    expect(res.status).toBe(403);
  });

  it('reports a group that does not exist', async () => {
    const res = await get(molly,
        'groups/00000000-0000-4000-8000-000000000000/posts');
    expect(res.status).toBe(404);
  });

  it('rejects an id that is not a uuid', async () => {
    const res = await get(molly, 'groups/not-a-group/posts');
    expect(res.status).toBe(400);
  });
});

describe('GET /posts with groups', () => {
  it('includes posts from the member\'s groups', async () => {
    const res = await get(molly, 'posts');
    const groups = new Set(res.body.filter((p) => p.group)
        .map((p) => p.group.name));
    expect([...groups].sort()).toEqual(
        ['Late Night Coders', 'Paperback Exchange', 'Trail Walkers']);
  });

  it('leaves out posts from other groups', async () => {
    const res = await get(molly, 'posts');
    const content = res.body.map((p) => p.content).join();
    expect(content).not.toMatch(/tomato seedlings/);
  });
});
