import {
  createRestApiDriver,
  type ContentTypesDriver,
} from '@plone/controlpanels';
import { restApiBackend } from '../SharedControlpanels/restApiBackend';
import { restApiRequest } from '../SharedControlpanels/restApiRequest';

/**
 * The content types driver for the site's backend: `@plone/controlpanels`'
 * plone.restapi driver, which uses `@content-types`, `@behaviors` and
 * `@workflows` (plone/plone.restapi#2061) when the backend has them.
 */
export async function loadRestApiDriver(): Promise<ContentTypesDriver> {
  return createRestApiDriver(restApiRequest, await restApiBackend());
}
