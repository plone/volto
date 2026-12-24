import { Redirect, useParams } from 'react-router-dom';
import { CONTENT_RULES_BASE_PATH, contentRuleHref } from '@plone/controlpanels';

/**
 * Sends the URLs of the old content rules control panel,
 * `/controlpanel/rules[/{id}/configure]`, to the new one.
 */
export default function RulesRedirect() {
  const { id } = useParams<{ id?: string }>();
  return (
    <Redirect
      to={
        id && id !== 'add'
          ? contentRuleHref(CONTENT_RULES_BASE_PATH, id)
          : CONTENT_RULES_BASE_PATH
      }
    />
  );
}
