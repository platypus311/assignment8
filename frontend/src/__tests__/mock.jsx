import {beforeAll, afterAll, afterEach, beforeEach} from 'vitest';
import {http, HttpResponse} from 'msw';
import {setupServer} from 'msw/node';

import {API} from '../auth/AuthContext';

export const molly = {email: 'molly@books.com', password: 'mollymember'};

export const server = setupServer(
    http.get(`${API}/me`, () => new HttpResponse(null, {status: 401})),
    http.post(`${API}/login`, async ({request}) => {
      const {email, password} = await request.json();
      return email === molly.email && password === molly.password ?
        HttpResponse.json({name: 'Molly Member'}) :
        new HttpResponse(null, {status: 401});
    }),
    http.post(`${API}/logout`, () => new HttpResponse(null, {status: 204})),
    http.get(`${API}/posts`, () => HttpResponse.json([])),
    http.get(`${API}/groups`, () => HttpResponse.json([])),
);

beforeAll(() => server.listen({onUnhandledRequest: 'error'}));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

beforeEach(() => {
  window.history.pushState({}, '', '/');
});

export const loggedIn = () => {
  server.use(http.get(`${API}/me`, () =>
    HttpResponse.json({name: 'Molly Member'})));
};

/**
 * @param {Array<object>|(() => object)} posts posts to serve, or a handler
 */
export function servePosts(posts) {
  server.use(http.get(`${API}/posts`, typeof posts === 'function' ?
    posts : () => HttpResponse.json(posts)));
}

/**
 * @param {Array<object>|(() => object)} groups groups to serve, or a handler
 */
export function serveGroups(groups) {
  server.use(http.get(`${API}/groups`, typeof groups === 'function' ?
    groups : () => HttpResponse.json(groups)));
}
