import {useContext} from 'react';
import {Link as RouterLink, Route, Routes, useLocation} from 'react-router-dom';
import PropTypes from 'prop-types';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import GroupsIcon from '@mui/icons-material/Groups';
import HomeIcon from '@mui/icons-material/Home';
import LogoutIcon from '@mui/icons-material/Logout';

import {AuthContext} from '../auth/AuthContext';
import {GroupsProvider} from '../groups/GroupsContext';
import GroupFeed from '../groups/GroupFeed';
import GroupList from '../groups/GroupList';
import PostList from '../posts/PostList';

/**
 * Title of the page shown in the main column.
 * @param {object} props component props
 * @param {string} props.children the title
 * @returns {object} JSX
 */
function Heading({children}) {
  return (
    <Typography variant="h5" component="h2" sx={{mb: 2}}>{children}</Typography>
  );
}

Heading.propTypes = {
  children: PropTypes.string.isRequired,
};

/**
 * Home page for a logged in member: a toolbar and navigation bar above
 * either every post or one group's posts. On a desktop the member's
 * groups are always listed beside the posts; on a phone they have a
 * page of their own.
 * @returns {object} JSX
 */
function Home() {
  const {user, logout} = useContext(AuthContext);
  const {pathname} = useLocation();
  const tab = pathname.startsWith('/groups') ? 1 : 0;
  return (
    <GroupsProvider>
      <Box sx={{minHeight: '100vh', bgcolor: 'grey.100'}}>
        <AppBar position="sticky">
          <Toolbar>
            <Typography variant="h6" component="h1" sx={{flexGrow: 1}}>
              CSE186 Social
            </Typography>
            <Typography sx={{mr: 1, display: {xs: 'none', sm: 'block'}}}>
              {user.name}
            </Typography>
            <IconButton color="inherit" aria-label="logout" onClick={logout}>
              <LogoutIcon />
            </IconButton>
          </Toolbar>
          <Tabs value={tab} variant="fullWidth" textColor="inherit"
            indicatorColor="secondary" aria-label="navigation">
            <Tab icon={<HomeIcon />} iconPosition="start" label="Home"
              component={RouterLink} to="/" />
            <Tab icon={<GroupsIcon />} iconPosition="start" label="Groups"
              component={RouterLink} to="/groups" />
          </Tabs>
        </AppBar>
        <Container maxWidth="lg" disableGutters
          sx={{display: 'flex', justifyContent: 'center', gap: 3,
            p: {xs: 1, sm: 3}}}>
          <Paper component="aside" aria-label="your groups" variant="outlined"
            sx={{display: {xs: 'none', md: 'block'}, width: 300,
              flexShrink: 0, alignSelf: 'flex-start'}}>
            <Typography variant="h6" component="h2" sx={{px: 2, pt: 2}}>
              Your groups
            </Typography>
            <GroupList />
          </Paper>
          <Box component="main" sx={{flex: 1, minWidth: 0, maxWidth: 600}}>
            <Routes>
              <Route path="groups" element={
                <>
                  <Heading>Your groups</Heading>
                  <Paper variant="outlined"><GroupList /></Paper>
                </>
              } />
              <Route path="groups/:id" element={<GroupFeed />} />
              <Route path="*" element={
                <>
                  <Heading>{`Welcome, ${user.name}`}</Heading>
                  <PostList path="posts" />
                </>
              } />
            </Routes>
          </Box>
        </Container>
      </Box>
    </GroupsProvider>
  );
}

export default Home;
