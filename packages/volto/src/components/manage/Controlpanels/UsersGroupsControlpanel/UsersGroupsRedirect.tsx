import { Redirect, useParams } from 'react-router-dom';
import {
  USERS_GROUPS_BASE_PATH,
  usersGroupsHref,
  type UsersGroupsSection,
} from '@plone/controlpanels';

const SECTIONS: Record<string, UsersGroupsSection> = {
  users: 'users',
  groups: 'groups',
  usergroupmembership: 'memberships',
};

/**
 * Sends the URLs of the old control panels, `/controlpanel/users`,
 * `/controlpanel/groups` and `/controlpanel/usergroupmembership`, to the
 * sections of the new one.
 */
export default function UsersGroupsRedirect() {
  const { panel } = useParams<{ panel: string }>();
  return (
    <Redirect to={usersGroupsHref(USERS_GROUPS_BASE_PATH, SECTIONS[panel])} />
  );
}
