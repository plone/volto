import { defineMessages, useIntl } from 'react-intl';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import {
  CONTENT_RULES_BASE_PATH,
  RulePage,
  RulesList,
} from '@plone/controlpanels';
import Unauthorized from '@plone/volto/components/theme/Unauthorized/Unauthorized';
import Helmet from '@plone/volto/helpers/Helmet/Helmet';
import ControlPanelToolbar from '../SharedControlpanels/ControlPanelToolbar';
import ContentRulesProviders from './ContentRulesProviders';

const messages = defineMessages({
  title: {
    id: 'Content Rules',
    defaultMessage: 'Content Rules',
  },
});

const SITE_SETUP = '/controlpanel';

type State = { userSession: { token?: string } };

/**
 * The content rules control panel: `/controlpanel/content-rules` lists the
 * rules, `/controlpanel/content-rules/{id}` shows one. The screens come from
 * `@plone/controlpanels`, which Plone Aurora uses too.
 */
export default function ContentRulesControlpanel() {
  const intl = useIntl();
  const { id } = useParams<{ id?: string }>();
  const token = useSelector((state: State) => state.userSession.token);

  if (!token) return <Unauthorized />;

  return (
    <div id="page-content-rules" className="ui container">
      <Helmet title={intl.formatMessage(messages.title)} />
      <ContentRulesProviders>
        {id ? (
          <RulePage key={id} id={id} />
        ) : (
          <RulesList siteSetupHref={SITE_SETUP} />
        )}
      </ContentRulesProviders>
      <ControlPanelToolbar
        pathname={CONTENT_RULES_BASE_PATH}
        backHref={id ? CONTENT_RULES_BASE_PATH : SITE_SETUP}
      />
    </div>
  );
}
