import {it, expect, describe} from 'vitest';
import {render, screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {http, HttpResponse} from 'msw';

import App from '../App';
import {API} from '../auth/AuthContext';
import {server, loggedIn, servePosts, serveGroups} from './mock';

const hikers = {
  id: '9d2c4c5e-7a61-4f0e-b1d2-3c4d5e6f7a01',
  name: 'Trail Walkers',
  description: 'Weekend hikes',
};
const coders = {
  id: '9d2c4c5e-7a61-4f0e-b1d2-3c4d5e6f7a02',
  name: 'Late Night Coders',
  description: 'Debugging after midnight',
};

const hike = {
  id: '1a2b3c4d-0000-4000-8000-000000000001',
  author: {name: 'Sam Slug'},
  content: 'Meet at the gate at nine',
  posted: '2026-11-08T17:00:00.000Z',
  group: {id: hikers.id, name: hikers.name},
};

/**
 * @param {number} [status] error status for a group's posts, if any
 */
function serveGroupPosts(status) {
  server.use(http.get(`${API}/groups/:id/posts`, () => status ?
    HttpResponse.json({message: 'no', status}, {status}) :
    HttpResponse.json([hike])));
}

const open = async (path, {groups = [coders, hikers], status} = {}) => {
  window.history.pushState({}, '', path);
  loggedIn();
  serveGroups(groups);
  servePosts([hike]);
  serveGroupPosts(status);
  render(<App />);
  await screen.findByRole('tab', {name: 'Home'});
};

const main = () => screen.getByRole('main');

describe('Groups', () => {
  it('Lists the member\'s groups beside the feed', async () => {
    await open('/');
    const aside = screen.getByLabelText('your groups');
    expect(await within(aside).findByText('Trail Walkers'))
        .toBeInTheDocument();
    expect(within(aside).getByText('Late Night Coders')).toBeInTheDocument();
  });

  it('Shows the groups page from the navigation bar', async () => {
    await open('/');
    await userEvent.click(await screen.findByRole('tab', {name: 'Groups'}));
    expect(window.location.pathname).toBe('/groups');
    expect(within(main()).getByRole('heading', {name: 'Your groups'}))
        .toBeInTheDocument();
    expect(await within(main()).findByText('Weekend hikes'))
        .toBeInTheDocument();
  });

  it('Shows a group\'s posts at a deep link when it is chosen', async () => {
    await open('/groups');
    await userEvent.click(await within(main()).findByText('Trail Walkers'));
    expect(window.location.pathname).toBe(`/groups/${hikers.id}`);
    expect(within(main()).getByRole('heading', {name: 'Trail Walkers'}))
        .toBeInTheDocument();
    expect(await screen.findByText('Meet at the gate at nine'))
        .toBeInTheDocument();
  });

  it('Highlights the open group', async () => {
    await open(`/groups/${hikers.id}`);
    const aside = screen.getByLabelText('your groups');
    const link = await within(aside).findByRole('link',
        {name: /Trail Walkers/, hidden: true});
    expect(link).toHaveClass('Mui-selected');
  });

  it('Returns to every post from the navigation bar', async () => {
    await open(`/groups/${hikers.id}`);
    await userEvent.click(await screen.findByRole('tab', {name: 'Home'}));
    expect(window.location.pathname).toBe('/');
    expect(await screen.findByText('Welcome, Molly Member'))
        .toBeInTheDocument();
  });

  it('Opens a group from the link on a post', async () => {
    await open('/');
    const card = await screen.findByLabelText('post by Sam Slug');
    await userEvent.click(within(card).getByRole('link',
        {name: 'Trail Walkers'}));
    expect(window.location.pathname).toBe(`/groups/${hikers.id}`);
  });

  it('Refuses a group the member does not belong to', async () => {
    await open(`/groups/${coders.id}`, {groups: [hikers], status: 403});
    expect(await screen.findByText('You are not a member of this group'))
        .toBeInTheDocument();
    expect(within(main()).getByRole('heading', {name: 'Group'}))
        .toBeInTheDocument();
  });

  it('Reports a group that does not exist', async () => {
    await open(`/groups/${coders.id}`, {status: 404});
    expect(await screen.findByText('Group not found')).toBeInTheDocument();
  });

  it('Reports any other failure to load a group\'s posts', async () => {
    await open(`/groups/${hikers.id}`, {status: 500});
    expect(await screen.findByText('Unable to load posts'))
        .toBeInTheDocument();
  });

  it('Says when the member has no groups', async () => {
    await open('/groups', {groups: []});
    expect(await within(main()).findByText('No groups yet'))
        .toBeInTheDocument();
  });

  it('Reports a failure to load groups', async () => {
    await open('/groups', {groups: () => HttpResponse.error()});
    expect(await within(main()).findByText('Unable to load groups'))
        .toBeInTheDocument();
  });
});
