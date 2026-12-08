import {useContext} from 'react';
import {Link as RouterLink, useMatch} from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import CircularProgress from '@mui/material/CircularProgress';
import List from '@mui/material/List';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import GroupsIcon from '@mui/icons-material/Groups';

import {GroupsContext} from './GroupsContext';

/**
 * The groups the member belongs to; choosing one opens its posts at
 * a deep link, and the open group is highlighted.
 * @returns {object} JSX
 */
function GroupList() {
  const {data: groups, error} = useContext(GroupsContext);
  const openId = useMatch('/groups/:id')?.params.id;

  if (error !== undefined) {
    return <Alert severity="error">Unable to load groups</Alert>;
  }
  if (!groups) {
    return <CircularProgress aria-label="loading groups" sx={{m: 2}} />;
  }
  if (!groups.length) {
    return (
      <Typography color="text.secondary" sx={{p: 2}}>No groups yet</Typography>
    );
  }
  return (
    <List component="nav" aria-label="groups">
      {groups.map((group) => (
        <ListItemButton key={group.id} component={RouterLink}
          to={`/groups/${group.id}`}
          selected={openId === group.id}>
          <ListItemAvatar>
            <Avatar><GroupsIcon /></Avatar>
          </ListItemAvatar>
          <ListItemText primary={group.name} secondary={group.description} />
        </ListItemButton>
      ))}
    </List>
  );
}

export default GroupList;
