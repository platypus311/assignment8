import {BrowserRouter, Routes, Route} from 'react-router-dom';
import CssBaseline from '@mui/material/CssBaseline';

import {AuthProvider} from './auth/AuthContext';
import Protected from './auth/Protected';
import Login from './login/Login';
import Home from './home/Home';

/**
 * Root of the single page app: routing plus the authentication context.
 * @returns {object} JSX
 */
function App() {
  return (
    <BrowserRouter>
      <CssBaseline />
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/*" element={<Protected><Home /></Protected>} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
