import {it, expect, describe} from 'vitest';
import {render, screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {HttpResponse} from 'msw';

import App from '../App';
import {when} from '../posts/when';
import {PREVIEW} from '../posts/PostCard';
import {loggedIn, servePosts} from './mock';

const long = 'A trail report. '.repeat(20).trim();

const posts = [
  {
    id: '6b0f1c1e-1d34-4a8b-9a43-1f5e2c7d0a01',
    author: {name: 'Sam Slug'},
    content: 'Saw a banana slug on the way home',
    posted: new Date().toISOString(),
  },
  {
    id: '6b0f1c1e-1d34-4a8b-9a43-1f5e2c7d0a02',
    author: {name: 'Rita Redwood'},
    content: long,
    posted: '2025-03-04T17:00:00.000Z',
  },
];

const showFeed = (served) => {
  loggedIn();
  servePosts(served);
  render(<App />);
};

describe('Feed', () => {
  it('Shows every post with its author', async () => {
    showFeed(posts);
    const list = await screen.findByLabelText('posts');
    const cards = within(list).getAllByRole('article');
    expect(cards).toHaveLength(2);
    expect(within(cards[0]).getByText('Sam Slug')).toBeInTheDocument();
    expect(within(cards[0]).getByText(/banana slug/)).toBeInTheDocument();
    expect(within(cards[1]).getByText('Rita Redwood')).toBeInTheDocument();
  });

  it('Shows when each post was made', async () => {
    showFeed(posts);
    expect(await screen.findByText(/^Today @/)).toBeInTheDocument();
    expect(screen.getByText(/, 2025 @/)).toBeInTheDocument();
  });

  it('Truncates a long post until See more is clicked', async () => {
    showFeed(posts);
    const card = await screen.findByLabelText('post by Rita Redwood');
    expect(within(card).queryByText(long)).not.toBeInTheDocument();
    await userEvent.click(within(card).getByText('See more'));
    expect(within(card).getByText(long)).toBeInTheDocument();
    expect(within(card).queryByText('See more')).not.toBeInTheDocument();
  });

  it('Says when there are no posts', async () => {
    showFeed([]);
    expect(await screen.findByText('No posts yet')).toBeInTheDocument();
  });

  it('Reports a failure to load posts', async () => {
    showFeed(() => HttpResponse.error());
    expect(await screen.findByText('Unable to load posts'))
        .toBeInTheDocument();
  });

  it('Returns to the login page when the session has expired', async () => {
    showFeed(() => new HttpResponse(null, {status: 401}));
    await screen.findByText('Welcome, Molly Member');
    expect(await screen.findByRole('heading', {name: 'Sign in'}))
        .toBeInTheDocument();
  });
});

describe('when', () => {
  const now = new Date(2026, 11, 7, 14, 0);

  it('Says Today for a post made today', () => {
    expect(when(new Date(2026, 11, 7, 9, 5).toISOString(), now))
        .toBe('Today @ 9:05 AM');
  });

  it('Gives the month and day for an earlier day this year', () => {
    expect(when(new Date(2026, 3, 14, 19, 17).toISOString(), now))
        .toBe('Apr 14 @ 7:17 PM');
  });

  it('Gives the year for a post from an earlier year', () => {
    expect(when(new Date(2025, 4, 27, 6, 14).toISOString(), now))
        .toBe('May 27, 2025 @ 6:14 AM');
  });

  it('Defaults to the current time', () => {
    expect(when(new Date().toISOString())).toMatch(/^Today @/);
  });

  it('Cuts the preview at a sensible length', () => {
    expect(long.length).toBeGreaterThan(PREVIEW);
  });
});
