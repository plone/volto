import { matchPath } from 'react-router-dom';
import config from './registry';
import ChangePassword from '@plone/volto/components/manage/Preferences/ChangePassword';
import { getExternalRoutes, multilingualRoutes } from './routes';

describe('externalRoutes', () => {
  it('computes regular externalRoutes correctly', () => {
    config.settings.externalRoutes = [
      {
        match: {
          path: '/test',
        },
      },
    ];
    const testRoute = getExternalRoutes().find((r) => r.path === '/test');
    expect(testRoute).not.toBeUndefined();
  });
  it('computes shorthand externalRoutes correctly', () => {
    config.settings.externalRoutes = [{ match: '/test' }];
    const testRoute = getExternalRoutes().find((r) => r.path === '/test');
    expect(testRoute).not.toBeUndefined();
  });
  it('ignores invalid routes', () => {
    config.settings.externalRoutes = [
      '/test',
      { '/test': true },
      ['/test'],
      { match: ['/test'] },
      { match: 123 },
    ];
    const externalRoutes = getExternalRoutes();
    const testRoute = externalRoutes.find((r) => r.path === '/test');
    expect(testRoute).toBeUndefined();
    expect(externalRoutes.length).toEqual(0);
  });
});

describe('multilingualRoutes', () => {
  it('does not match the login route below change-password', () => {
    // An anonymous visitor on /<lang>/change-password is sent to
    // /<lang>/change-password/login. If this route matched that too, it would
    // render ChangePassword again and redirect forever.
    const route = multilingualRoutes.find(
      (r) => r.component === ChangePassword,
    );
    const lang = config.settings.supportedLanguages[0];
    expect(matchPath(`/${lang}/change-password`, route)).not.toBeNull();
    expect(matchPath(`/${lang}/change-password/login`, route)).toBeNull();
  });
});
