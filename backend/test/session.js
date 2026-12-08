import {beforeAll, afterAll} from 'vitest';
import supertest from 'supertest';
import * as db from './db.js';
import app from '../src/app.js';

export const molly = {email: 'molly@books.com', password: 'mollymember'};
export const anna = {email: 'anna@books.com', password: 'annaadmin'};

let server;
export const api = {request: undefined};

beforeAll(async () => {
  server = app.listen();
  api.request = supertest(server);
  await db.reset();
});

afterAll(async () => {
  db.close();
  await server.close();
});

/**
 * @param {object} credentials email and password
 * @returns {Promise<string>} the session cookie, ready for a Cookie header
 */
export async function sessionCookie(credentials) {
  const res = await api.request.post('/api/v0/login').send(credentials);
  return res.headers['set-cookie'][0].split(';')[0];
}

/**
 * @param {Array<object>} posts posts as returned by the API
 * @returns {boolean} whether the posts are ordered most recent first
 */
export function newestFirst(posts) {
  const times = posts.map((p) => p.posted);
  return times.join() === [...times].sort().reverse().join();
}
