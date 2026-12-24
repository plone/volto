import type { RestApiRequest } from '@plone/controlpanels';
import Api from '@plone/volto/helpers/Api/Api';

// Volto's `Api` adds its methods in the constructor, so they aren't typed.
type ApiMethod = (
  path: string,
  options: {
    data?: unknown;
    params?: Record<string, string>;
    headers?: Record<string, string>;
  },
) => Promise<unknown>;

/** plone.restapi requests through Volto's API client, with its credentials. */
export const restApiRequest: RestApiRequest = <T>(
  ...[method, path, options]: Parameters<RestApiRequest>
) => {
  const api = new Api() as unknown as Record<string, ApiMethod>;
  return api[method === 'delete' ? 'del' : method](path, {
    data: options?.data,
    params: options?.params,
    headers: options?.headers,
  }) as Promise<T>;
};
