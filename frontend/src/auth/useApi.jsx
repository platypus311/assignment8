import {useContext, useEffect, useState} from 'react';

import {API, AuthContext} from './AuthContext';

/**
 * GET a path from the API with the session cookie. An expired session
 * logs the member out; any other failure is reported by its status,
 * or 0 when the server could not be reached.
 * @param {string} path API path, e.g. "posts"
 * @returns {{data?: object, error?: number}} the response once it arrives
 */
export function useApi(path) {
  const {logout} = useContext(AuthContext);
  const [state, setState] = useState({});

  useEffect(() => {
    fetch(`${API}/${path}`, {credentials: 'include'})
        .then(async (res) => {
          if (res.status === 401) {
            logout();
          } else if (res.ok) {
            setState({data: await res.json()});
          } else {
            setState({error: res.status});
          }
        })
        .catch(() => setState({error: 0}));
  }, [path, logout]);

  return state;
}
