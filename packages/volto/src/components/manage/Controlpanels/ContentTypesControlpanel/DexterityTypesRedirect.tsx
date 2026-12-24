import { Redirect, useParams } from 'react-router-dom';
import { CONTENT_TYPES_BASE_PATH, contentTypeHref } from '@plone/controlpanels';

/**
 * Sends the old content types control panel's URLs,
 * `/controlpanel/dexterity-types[/{type}]`, to the new one.
 */
export default function DexterityTypesRedirect() {
  const { id } = useParams<{ id?: string }>();
  return (
    <Redirect
      to={
        id
          ? contentTypeHref(CONTENT_TYPES_BASE_PATH, id)
          : CONTENT_TYPES_BASE_PATH
      }
    />
  );
}
