import { defineMessages, useIntl } from 'react-intl';
import { useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import { PlaceRulesPage } from '@plone/controlpanels';
import ContentRulesProviders from '@plone/volto/components/manage/Controlpanels/ContentRulesControlpanel/ContentRulesProviders';
import ControlPanelToolbar from '@plone/volto/components/manage/Controlpanels/SharedControlpanels/ControlPanelToolbar';
import Unauthorized from '@plone/volto/components/theme/Unauthorized/Unauthorized';
import Helmet from '@plone/volto/helpers/Helmet/Helmet';
import { getBaseUrl } from '@plone/volto/helpers/Url/Url';

const messages = defineMessages({
  rules: {
    id: 'Rules',
    defaultMessage: 'Rules',
  },
});

type State = {
  content: { data?: { title?: string } | null };
  userSession: { token?: string };
};

/**
 * The content rules of a folder, `/{path}/rules`. It's the same data as the
 * content rules control panel, from the folder's side. The screen comes from
 * `@plone/controlpanels`, which Plone Aurora uses too.
 */
export default function Rules() {
  const intl = useIntl();
  const { pathname } = useLocation();
  const title = useSelector((state: State) => state.content.data?.title);
  const token = useSelector((state: State) => state.userSession.token);
  const path = getBaseUrl(pathname) || '/';

  if (!token) return <Unauthorized />;

  return (
    <div id="page-rules" className="ui container">
      <Helmet title={intl.formatMessage(messages.rules)} />
      <ContentRulesProviders>
        <PlaceRulesPage key={path} place={{ path, title: title ?? '' }} />
      </ContentRulesProviders>
      <ControlPanelToolbar pathname={pathname} backHref={path} />
    </div>
  );
}
