import {useContext, useState} from 'react';
import {Navigate, useLocation} from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';

import {AuthContext} from '../auth/AuthContext';

/**
 * Login screen, laid out for mobile first and centred on desktop.
 * @returns {object} JSX
 */
function Login() {
  const {user, login} = useContext(AuthContext);
  const location = useLocation();
  const [credentials, setCredentials] = useState({email: '', password: ''});
  const [error, setError] = useState('');

  if (user) {
    return <Navigate to={location.state?.from ?? '/'} replace />;
  }

  const change = (event) => {
    const {name, value} = event.target;
    setCredentials({...credentials, [name]: value});
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      if (!(await login(credentials))) {
        setError('Invalid email or password');
      }
    } catch {
      setError('Unable to reach the server, please try again');
    }
  };

  return (
    <Box
      component="main"
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'grey.100',
        p: 2,
      }}
    >
      <Card variant="outlined" sx={{width: '100%', maxWidth: 420, p: 4}}>
        <Stack component="form" spacing={2} noValidate onSubmit={submit}>
          <Avatar sx={{bgcolor: 'primary.main', alignSelf: 'center'}}>
            <LockOutlinedIcon />
          </Avatar>
          <Typography component="h1" variant="h4" align="center">
            Sign in
          </Typography>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            value={credentials.email}
            onChange={change}
            required
            fullWidth
          />
          <TextField
            label="Password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={credentials.password}
            onChange={change}
            required
            fullWidth
          />
          <Button type="submit" variant="contained" size="large" fullWidth>
            Sign in
          </Button>
        </Stack>
      </Card>
    </Box>
  );
}

export default Login;
