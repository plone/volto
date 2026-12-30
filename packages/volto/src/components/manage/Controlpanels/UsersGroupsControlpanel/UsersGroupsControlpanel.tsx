import { useEffect, useState } from 'react';
import { jwtDecode } from 'jwt-decode';
import { defineMessages, useIntl } from 'react-intl';
import { useSelector } from 'react-redux';
import { Redirect, useParams } from 'react-router-dom';
import {
  USERS_GROUPS_BASE_PATH,
  UsersGroupsDriverProvider,
  UsersGroupsPanel,
  canAdminister,
  createUsersGroupsRestApiDriver,
  isUsersGroupsSection,
  usersGroupsHref,
  viewerFrom,
  type UsersGroupsDriver,
  type Viewer,
} from '@plone/controlpanels';
import Unauthorized from '@plone/volto/components/theme/Unauthorized/Unauthorized';
import Helmet from '@plone/volto/helpers/Helmet/Helmet';
import ControlPanelScreens from '../SharedControlpanels/ControlPanelScreens';
import ControlPanelToolbar from '../SharedControlpanels/ControlPanelToolbar';
import { restApiBackend } from '../SharedControlpanels/restApiBackend';
import { restApiRequest } from '../SharedControlpanels/restApiRequest';

const messages = defineMessages({
  title: {
    id: 'Users and Groups',
    defaultMessage: 'Users and Groups',
  },
  loading: {
    id: 'loading',
    defaultMessage: 'Loading',
  },
  loadError: {
    id: 'The users and groups could not be loaded.',
    defaultMessage: 'The users and groups could not be loaded.',
  },
});

type State = { userSession: { token?: string } };

const useUserId = () => {
  const token = useSelector((state: State) => state.userSession.token);
  return token ? jwtDecode(token).sub : undefined;
};

/**
 * The users and groups control panel,
 * `/controlpanel/users-groups/{section}[/{id}]`. The screens come from
 * `@plone/controlpanels`, which Plone Aurora uses too.
 */
export default function UsersGroupsControlpanel() {
  const intl = useIntl();
  const userId = useUserId();
  const { section, id } = useParams<{ section?: string; id?: string }>();
  const [loaded, setLoaded] = useState<{
    driver: UsersGroupsDriver;
    viewer: Viewer;
  }>();
  const [error, setError] = useState<{ status?: number }>();

  useEffect(() => {
    if (!userId) return;
    let current = true;
    const load = async () => {
      const driver = createUsersGroupsRestApiDriver(
        restApiRequest,
        await restApiBackend(),
      );
      return { driver, viewer: viewerFrom(await driver.getUser(userId)) };
    };
    load().then(
      (result) => current && setLoaded(result),
      (reason) => current && setError(reason ?? {}),
    );
    return () => {
      current = false;
    };
  }, [userId]);

  if (
    !userId ||
    [401, 403].includes(error?.status ?? 0) ||
    (loaded && !canAdminister(loaded.viewer))
  ) {
    return <Unauthorized />;
  }
  if (!isUsersGroupsSection(section)) {
    return <Redirect to={usersGroupsHref(USERS_GROUPS_BASE_PATH, 'users')} />;
  }

  return (
    <div id="page-users-groups" className="ui container">
      <Helmet title={intl.formatMessage(messages.title)} />
      {error && <p>{intl.formatMessage(messages.loadError)}</p>}
      {!error && !loaded && <p>{intl.formatMessage(messages.loading)}</p>}
      {loaded && (
        <ControlPanelScreens>
          <UsersGroupsDriverProvider driver={loaded.driver}>
            <UsersGroupsPanel
              viewer={loaded.viewer}
              section={section}
              id={id}
            />
          </UsersGroupsDriverProvider>
        </ControlPanelScreens>
      )}
      <ControlPanelToolbar
        pathname={USERS_GROUPS_BASE_PATH}
        backHref="/controlpanel"
      />
    </div>
  );
}
