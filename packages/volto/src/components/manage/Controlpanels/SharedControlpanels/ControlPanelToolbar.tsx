import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { defineMessages, useIntl } from 'react-intl';
import { Link } from 'react-router-dom';
import Icon from '@plone/volto/components/theme/Icon/Icon';
import Toolbar from '@plone/volto/components/manage/Toolbar/Toolbar';
import { useClient } from '@plone/volto/hooks';
import backSVG from '@plone/volto/icons/back.svg';

const messages = defineMessages({
  back: {
    id: 'Back',
    defaultMessage: 'Back',
  },
});

/** Volto's toolbar for a shared control panel, with a link back. */
export default function ControlPanelToolbar({
  pathname,
  backHref,
  children,
}: {
  pathname: string;
  backHref: string;
  /** More items, after the link back. */
  children?: ReactNode;
}) {
  const intl = useIntl();
  const isClient = useClient();
  if (!isClient) return null;

  return createPortal(
    <Toolbar
      pathname={pathname}
      hideDefaultViewButtons
      inner={
        <>
          <Link to={backHref} className="item">
            <Icon
              name={backSVG}
              className="contents circled"
              size="30px"
              title={intl.formatMessage(messages.back)}
            />
          </Link>
          {children}
        </>
      }
    />,
    document.getElementById('toolbar') as HTMLElement,
  );
}
