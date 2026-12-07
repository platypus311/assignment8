import {createContext, useCallback, useEffect, useMemo, useState} from 'react';
import PropTypes from 'prop-types';

export const API = 'http://localhost:3010/api/v0';

export const AuthContext = createContext(null);

const post = (path, body) => fetch(`${API}/${path}`, {
  method: 'POST',
  credentials: 'include',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify(body),
});

/**
 * Holds the logged in member. The session itself lives in an HttpOnly
 * cookie the browser cannot read, so on start up the server is asked
 * whether that cookie still identifies someone.
 * @param {object} props component props
 * @param {object} props.children wrapped components
 * @returns {object} JSX
 */
export function AuthProvider({children}) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    fetch(`${API}/me`, {credentials: 'include'})
        .then((res) => (res.ok ? res.json() : null))
        .then((me) => me && setUser(me))
        .catch(() => undefined);
  }, []);

  const login = useCallback(async (credentials) => {
    const res = await post('login', credentials);
    if (!res.ok) {
      return false;
    }
    setUser(await res.json());
    return true;
  }, []);

  const logout = useCallback(async () => {
    await post('logout', {}).catch(() => undefined);
    setUser(null);
  }, []);

  const value = useMemo(() => ({user, login, logout}), [user, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};
