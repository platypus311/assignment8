import {useContext} from 'react';
import {useParams} from 'react-router-dom';
import Typography from '@mui/material/Typography';

import {GroupsContext} from './GroupsContext';
import PostList from '../posts/PostList';

/**
 * Posts in the group named by the URL, so a group can be deep linked.
 * @returns {object} JSX
 */
function GroupFeed() {
  const {id: groupId} = useParams();
  const {data: groups = []} = useContext(GroupsContext);
  const group = groups.find((g) => groupId === g.id);
  return (
    <>
      <Typography variant="h5" component="h2" sx={{mb: 2}}>
        {group ? group.name : 'Group'}
      </Typography>
      <PostList key={groupId} path={`groups/${groupId}/posts`} />
    </>
  );
}

export default GroupFeed;
