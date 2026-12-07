import {useContext, useEffect, useState} from 'react';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import {API, AuthContext} from '../auth/AuthContext';
import PostCard from './PostCard';

/**
 * The feed: every post the logged in member may see, newest first,
 * fetched from the server each time the list is shown.
 * @returns {object} JSX
 */
function PostList() {
  const {logout} = useContext(AuthContext);
  const [posts, setPosts] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`${API}/posts`, {credentials: 'include'})
        .then(async (res) => {
          if (res.status === 401) {
            logout();
          } else {
            setPosts(await res.json());
          }
        })
        .catch(() => setError('Unable to load posts'));
  }, [logout]);

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }
  if (!posts) {
    return <CircularProgress aria-label="loading posts" sx={{mx: 'auto'}} />;
  }
  if (!posts.length) {
    return <Typography color="text.secondary">No posts yet</Typography>;
  }
  return (
    <Stack component="section" aria-label="posts" spacing={2}>
      {posts.map((post) => <PostCard key={post.id} post={post} />)}
    </Stack>
  );
}

export default PostList;
