import {createContext} from 'react';
import PropTypes from 'prop-types';

import {useApi} from '../auth/useApi';

export const GroupsContext = createContext({});

/**
 * Fetches the groups the logged in member belongs to once, for the
 * group list and the group pages beneath it.
 * @param {object} props component props
 * @param {object} props.children wrapped components
 * @returns {object} JSX
 */
export function GroupsProvider({children}) {
  const groups = useApi('groups');
  return (
    <GroupsContext.Provider value={groups}>{children}</GroupsContext.Provider>
  );
}

GroupsProvider.propTypes = {
  children: PropTypes.node.isRequired,
};
