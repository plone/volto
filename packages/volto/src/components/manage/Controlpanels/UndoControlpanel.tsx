import { defineMessages, useIntl } from 'react-intl';
import {
  UndoControlPanel,
  UndoDriverProvider,
  createRestApiUndoDriver,
} from '@plone/controlpanels';
import Helmet from '@plone/volto/helpers/Helmet/Helmet';
import ControlPanelScreens from './SharedControlpanels/ControlPanelScreens';
import ControlPanelToolbar from './SharedControlpanels/ControlPanelToolbar';
import { restApiRequest } from './SharedControlpanels/restApiRequest';

const messages = defineMessages({
  undo: {
    id: 'Undo',
    defaultMessage: 'Undo',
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

  return (
    <div id="page-undo" className="ui container">
      <Helmet title={intl.formatMessage(messages.undo)} />
      <ControlPanelScreens>
        <UndoDriverProvider driver={driver}>
          <UndoControlPanel siteSetupHref={SITE_SETUP} />
        </UndoDriverProvider>
      </ControlPanelScreens>
      <ControlPanelToolbar
        pathname="/controlpanel/undo"
        backHref={SITE_SETUP}
      />
    </div>
  );
}
