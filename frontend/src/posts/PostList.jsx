import PropTypes from 'prop-types';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import {useApi} from '../auth/useApi';
import PostCard from './PostCard';

const MESSAGES = {
  403: 'You are not a member of this group',
  404: 'Group not found',
};

/**
 * A list of posts, newest first, fetched from the server each time the
 * list is shown.
 * @param {object} props component props
 * @param {string} props.path API path of the posts, e.g. "posts"
 * @returns {object} JSX
 */
function PostList({path}) {
  const {data: posts, error} = useApi(path);

  if (error !== undefined) {
    const message = MESSAGES[error] || 'Unable to load posts';
    return <Alert severity="error">{message}</Alert>;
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

PostList.propTypes = {
  path: PropTypes.string.isRequired,
};

export default PostList;
