import {
  createRestApiDriver,
  detectRestApi,
  type ContentTypesBackend,
  type ContentTypesDriver,
} from '@plone/controlpanels';
import { restApiRequest } from '../SharedControlpanels/restApiRequest';

// Which services the backend has, once it's clear, for the session.
let known: ContentTypesBackend | undefined;

/**
 * The content types driver for the site's backend: `@plone/controlpanels`'
 * plone.restapi driver, which uses `@content-types`, `@behaviors` and
 * `@workflows` (plone/plone.restapi#2061) when the backend has them.
 */
export async function loadRestApiDriver(): Promise<ContentTypesDriver> {
  if (!known) {
    const { backend, clear } = await detectRestApi(restApiRequest);
    if (clear) known = backend;
    return createRestApiDriver(restApiRequest, backend);
  }
  return createRestApiDriver(restApiRequest, known);
}
