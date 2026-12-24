import { detectRestApi, type RestApiBackend } from '@plone/controlpanels';
import { restApiRequest } from './restApiRequest';

// What the backend has, once it's clear, for the session.
let known: RestApiBackend | undefined;

/**
 * What the site's plone.restapi has, for every control panel of
 * `@plone/controlpanels`: each derives its capabilities from it.
 */
export async function restApiBackend(): Promise<RestApiBackend> {
  if (known) return known;
  const { backend, clear } = await detectRestApi(restApiRequest);
  if (clear) known = backend;
  return backend;
}
