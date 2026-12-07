import {it, expect, beforeAll, afterAll, afterEach, beforeEach} from 'vitest';
import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {http, HttpResponse} from 'msw';
import {setupServer} from 'msw/node';

import App from '../App';
import {API} from '../auth/AuthContext';

const molly = {email: 'molly@books.com', password: 'mollymember'};

const server = setupServer(
    http.get(`${API}/me`, () => new HttpResponse(null, {status: 401})),
    http.post(`${API}/login`, async ({request}) => {
      const {email, password} = await request.json();
      return email === molly.email && password === molly.password ?
        HttpResponse.json({name: 'Molly Member'}) :
        new HttpResponse(null, {status: 401});
    }),
    http.post(`${API}/logout`, () => new HttpResponse(null, {status: 204})),
);

beforeAll(() => server.listen({onUnhandledRequest: 'error'}));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

beforeEach(() => {
  window.history.pushState({}, '', '/');
});

const loggedIn = () => {
  server.use(http.get(`${API}/me`, () =>
    HttpResponse.json({name: 'Molly Member'})));
};

const loginPageShown = async () => {
  expect(await screen.findByRole('heading', {name: 'Sign in'}))
      .toBeInTheDocument();
};

const fillIn = async (email, password) => {
  await loginPageShown();
  await userEvent.type(screen.getByLabelText(/Email/), email);
  await userEvent.type(screen.getByLabelText(/Password/), password);
  await userEvent.click(screen.getByRole('button', {name: 'Sign in'}));
};

it('Shows the login page when not logged in', async () => {
  render(<App />);
  expect(screen.getByRole('heading', {name: 'Sign in'})).toBeInTheDocument();
  expect(window.location.pathname).toBe('/login');
});

it('Masks the password', async () => {
  render(<App />);
  expect(screen.getByLabelText(/Password/)).toHaveAttribute(
      'type', 'password');
});

it('Logs in with valid credentials', async () => {
  render(<App />);
  await fillIn(molly.email, molly.password);
  expect(await screen.findByText('Welcome, Molly Member')).toBeInTheDocument();
  expect(window.location.pathname).toBe('/');
});

it('Rejects invalid credentials', async () => {
  render(<App />);
  await fillIn(molly.email, 'wrong');
  expect(await screen.findByText('Invalid email or password'))
      .toBeInTheDocument();
});

it('Reports an unreachable server', async () => {
  server.use(http.post(`${API}/login`, () => HttpResponse.error()));
  render(<App />);
  await fillIn(molly.email, molly.password);
  expect(await screen.findByText(/Unable to reach the server/))
      .toBeInTheDocument();
});

it('Logs out', async () => {
  render(<App />);
  await fillIn(molly.email, molly.password);
  await userEvent.click(await screen.findByLabelText('logout'));
  await loginPageShown();
});

it('Logs out even if the server is unreachable', async () => {
  server.use(http.post(`${API}/logout`, () => HttpResponse.error()));
  loggedIn();
  render(<App />);
  await userEvent.click(await screen.findByLabelText('logout'));
  await loginPageShown();
});

it('Restores an existing session', async () => {
  loggedIn();
  render(<App />);
  expect(await screen.findByText('Welcome, Molly Member')).toBeInTheDocument();
});

it('Returns to a deep link after restoring a session', async () => {
  window.history.pushState({}, '', '/somewhere');
  loggedIn();
  render(<App />);
  await screen.findByText('Welcome, Molly Member');
  expect(window.location.pathname).toBe('/somewhere');
});

it('Leaves the login page when already logged in', async () => {
  window.history.pushState({}, '', '/login');
  loggedIn();
  render(<App />);
  await screen.findByText('Welcome, Molly Member');
  expect(window.location.pathname).toBe('/');
});

it('Stays on the login page if the server is unreachable', async () => {
  let asked;
  const checked = new Promise((resolve) => {
    asked = resolve;
  });
  server.use(http.get(`${API}/me`, () => {
    asked();
    return HttpResponse.error();
  }));
  render(<App />);
  await checked;
  await new Promise((resolve) => setTimeout(resolve, 10));
  expect(screen.getByRole('heading', {name: 'Sign in'})).toBeInTheDocument();
});
