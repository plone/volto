import type { Page } from '@playwright/test';

/** Sets a record of the Plone registry through the REST API. */
export async function setRegistry(page: Page, record: string, value: unknown) {
  const hostname = process.env.BACKEND_HOST || '127.0.0.1';
  const siteId = process.env.SITE_ID || 'plone';
  const apiURL = process.env.API_PATH || `http://${hostname}:55001/${siteId}`;
  const token = Buffer.from('admin:secret').toString('base64');
  const response = await page.request.patch(`${apiURL}/@registry/`, {
    headers: { Accept: 'application/json', Authorization: `Basic ${token}` },
    data: { [record]: value },
  });
  if (!response.ok()) {
    throw new Error(
      `Setting the registry record ${record} failed: ${response.status()} ${response.statusText()}`,
    );
  }
}
