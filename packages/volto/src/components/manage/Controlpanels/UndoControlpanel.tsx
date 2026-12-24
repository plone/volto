import { createPortal } from 'react-dom';
import { defineMessages, useIntl } from 'react-intl';
import { Link } from 'react-router-dom';
import {
  UndoControlPanel,
  UndoDriverProvider,
  createRestApiUndoDriver,
} from '@plone/controlpanels';
import Helmet from '@plone/volto/helpers/Helmet/Helmet';
import Icon from '@plone/volto/components/theme/Icon/Icon';
import Toolbar from '@plone/volto/components/manage/Toolbar/Toolbar';
import { useClient } from '@plone/volto/hooks';
import backSVG from '@plone/volto/icons/back.svg';
import ControlPanelScreens from './SharedControlpanels/ControlPanelScreens';
import { restApiRequest } from './SharedControlpanels/restApiRequest';

const messages = defineMessages({
  undo: {
    id: 'Undo',
    defaultMessage: 'Undo',
  },
  back: {
    id: 'Back',
    defaultMessage: 'Back',
  },
});

const SITE_SETUP = '/controlpanel';

const driver = createRestApiUndoDriver(restApiRequest);

/**
 * The Undo control panel, `/controlpanel/undo`. The screen comes from
 * `@plone/controlpanels`, which Plone Aurora uses too.
 */
export default function UndoControlpanel() {
  const intl = useIntl();
  const isClient = useClient();

  return (
    <div id="page-undo" className="ui container">
      <Helmet title={intl.formatMessage(messages.undo)} />
      <ControlPanelScreens>
        <UndoDriverProvider driver={driver}>
          <UndoControlPanel siteSetupHref={SITE_SETUP} />
        </UndoDriverProvider>
      </ControlPanelScreens>
      {isClient &&
        createPortal(
          <Toolbar
            pathname="/controlpanel/undo"
            hideDefaultViewButtons
            inner={
              <Link to={SITE_SETUP} className="item">
                <Icon
                  name={backSVG}
                  className="contents circled"
                  size="30px"
                  title={intl.formatMessage(messages.back)}
                />
              </Link>
            }
          />,
          document.getElementById('toolbar') as HTMLElement,
        )}
    </div>
  );
}
