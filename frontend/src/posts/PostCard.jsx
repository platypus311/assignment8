import {useState} from 'react';
import {Link as RouterLink} from 'react-router-dom';
import PropTypes from 'prop-types';
import Avatar from '@mui/material/Avatar';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';

import {when} from './when';

export const PREVIEW = 160;

/**
 * One post: author, when it was posted and its text, which is cut
 * short until the reader asks to see the rest.
 * @param {object} props component props
 * @param {object} props.post the post to show
 * @returns {object} JSX
 */
function PostCard({post}) {
  const [expanded, setExpanded] = useState(false);
  const long = post.content.length > PREVIEW;
  const text = long && !expanded ?
    `${post.content.slice(0, PREVIEW).trimEnd()}...` : post.content;
  return (
    <Card component="article" variant="outlined"
      aria-label={`post by ${post.author.name}`}>
      <CardHeader
        avatar={<Avatar>{post.author.name[0]}</Avatar>}
        title={post.author.name}
        subheader={
          <>
            {when(post.posted)}
            {post.group && (
              <>
                {' in '}
                <Link component={RouterLink} to={`/groups/${post.group.id}`}>
                  {post.group.name}
                </Link>
              </>
            )}
          </>
        }
        sx={{pb: 0}}
      />
      <CardContent>
        <Typography sx={{whiteSpace: 'pre-line'}}>
          {text}
          {long && !expanded && (
            <Link component="button" underline="hover" sx={{ml: 0.5}}
              onClick={() => setExpanded(true)}>
              See more
            </Link>
          )}
        </Typography>
      </CardContent>
    </Card>
  );
}

PostCard.propTypes = {
  post: PropTypes.shape({
    author: PropTypes.shape({name: PropTypes.string.isRequired}).isRequired,
    content: PropTypes.string.isRequired,
    posted: PropTypes.string.isRequired,
    group: PropTypes.shape({
      id: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
    }),
  }).isRequired,
};

export default PostCard;
