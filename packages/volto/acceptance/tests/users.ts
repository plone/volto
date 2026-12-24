import type { Page } from '@playwright/test';

async function post(
  page: Page,
  endpoint: string,
  data: Record<string, unknown>,
) {
  const hostname = process.env.BACKEND_HOST || '127.0.0.1';
  const siteId = process.env.SITE_ID || 'plone';
  const apiURL = process.env.API_PATH || `http://${hostname}:55001/${siteId}`;
  const token = Buffer.from('admin:secret').toString('base64');
  const response = await page.request.post(`${apiURL}/${endpoint}`, {
    headers: { Accept: 'application/json', Authorization: `Basic ${token}` },
    data,
  });
  if (!response.ok()) {
    throw new Error(
      `POST ${endpoint} failed: ${response.status()} ${await response.text()}`,
    );
  }
}

/** Creates a user, with the password `password`. */
export async function createUser(
  page: Page,
  {
    username,
    fullname,
    roles = ['Member', 'Reader', 'Editor'],
  }: { username: string; fullname: string; roles?: string[] },
) {
  await post(page, '@users', {
    username,
    fullname,
    email: `${username}@example.com`,
    password: 'password',
    roles,
  });
}

export async function createGroup(
  page: Page,
  { groupname, users = [] }: { groupname: string; users?: string[] },
) {
  await post(page, '@groups', {
    groupname,
    title: groupname,
    email: `${groupname}@example.com`,
    roles: ['Member', 'Reader'],
    users,
  });
}
