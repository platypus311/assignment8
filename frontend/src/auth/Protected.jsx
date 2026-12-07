import {useContext} from 'react';
import {Navigate, useLocation} from 'react-router-dom';
import PropTypes from 'prop-types';

import {AuthContext} from './AuthContext';

/**
 * Only renders its children for a logged in member, otherwise sends
 * the browser to the login page, remembering where it was headed.
 * @param {object} props component props
 * @param {object} props.children protected components
 * @returns {object} JSX
 */
function Protected({children}) {
  const {user} = useContext(AuthContext);
  const location = useLocation();
  if (!user) {
    return <Navigate to="/login" replace state={{from: location.pathname}} />;
  }
  return children;
}

Protected.propTypes = {
  children: PropTypes.node.isRequired,
};

export default Protected;
