import { useMemo } from 'react';
import type { ReactNode } from 'react';
import {
  ContentTypesDriverProvider,
  type BehaviorMetadataMap,
  type ContentTypesDriver,
  type StateColor,
} from '@plone/controlpanels';
import config from '@plone/volto/registry';
import ControlPanelScreens from '../SharedControlpanels/ControlPanelScreens';

/**
 * Connects the content types control panel to Volto (see
 * `ControlPanelScreens`), with a driver and the site's configuration.
 */
export default function ContentTypesProviders({
  driver,
  children,
}: {
  driver: ContentTypesDriver;
  children: ReactNode;
}) {
  const behaviorMetadata = useMemo(
    () => config.settings.behaviorMetadata as BehaviorMetadataMap | undefined,
    [],
  );
  const stateColors = useMemo(
    () =>
      config.settings.workflowStateColors as
        | Record<string, StateColor>
        | undefined,
    [],
  );

  return (
    <ControlPanelScreens>
      <ContentTypesDriverProvider
        driver={driver}
        behaviorMetadata={behaviorMetadata}
        stateColors={stateColors}
      >
        {children}
      </ContentTypesDriverProvider>
    </ControlPanelScreens>
  );
}
