import {useContext} from 'react';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import IconButton from '@mui/material/IconButton';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import LogoutIcon from '@mui/icons-material/Logout';

import {AuthContext} from '../auth/AuthContext';

/**
 * Home page for a logged in member. Posts and groups come later.
 * @returns {object} JSX
 */
function Home() {
  const {user, logout} = useContext(AuthContext);
  return (
    <Box>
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
      <Container maxWidth="md" sx={{py: 3}}>
        <Typography variant="h5" component="h2">
          {`Welcome, ${user.name}`}
        </Typography>
        <Typography color="text.secondary">Nothing here yet</Typography>
      </Container>
    </Box>
  );
}

export default Home;
