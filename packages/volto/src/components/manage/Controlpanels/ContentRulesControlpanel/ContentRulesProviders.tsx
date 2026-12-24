import type { ReactNode } from 'react';
import {
  ContentRulesDriverProvider,
  createRestApiContentRulesDriver,
} from '@plone/controlpanels';
import ControlPanelScreens from '../SharedControlpanels/ControlPanelScreens';
import { restApiRequest } from '../SharedControlpanels/restApiRequest';

const driver = createRestApiContentRulesDriver(restApiRequest);

/**
 * Connects the screens of the content rules to Volto (see
 * `ControlPanelScreens`), with plone.restapi for their data.
 */
export default function ContentRulesProviders({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <ControlPanelScreens>
      <ContentRulesDriverProvider driver={driver}>
        {children}
      </ContentRulesDriverProvider>
    </ControlPanelScreens>
  );
}
