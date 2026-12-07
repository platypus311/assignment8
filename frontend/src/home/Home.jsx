import {useContext} from 'react';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import IconButton from '@mui/material/IconButton';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import LogoutIcon from '@mui/icons-material/Logout';

import {AuthContext} from '../auth/AuthContext';
import PostList from '../posts/PostList';

/**
 * Home page for a logged in member: a toolbar above the post feed,
 * full width on a phone and a centred column on a desktop.
 * @returns {object} JSX
 */
function Home() {
  const {user, logout} = useContext(AuthContext);
  return (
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
      </AppBar>
      <Container maxWidth="sm" disableGutters
        sx={{py: {xs: 1, sm: 3}, px: {xs: 1, sm: 0}}}>
        <Typography variant="h5" component="h2" sx={{mb: 2}}>
          {`Welcome, ${user.name}`}
        </Typography>
        <PostList />
      </Container>
    </Box>
  );
}

export default Home;
