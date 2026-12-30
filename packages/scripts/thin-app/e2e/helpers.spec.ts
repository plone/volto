import { expect, test } from '@plone/volto/acceptance/tests/test';
import { createContent } from '@plone/volto/acceptance/tests/content';
import { login } from '@plone/volto/acceptance/tests/login';
import { fixturePath } from '@plone/volto/acceptance/tests/fixtures';

// Loading this file is the check: a project's tests import these helpers
test('the helpers of Volto can be imported', () => {
  expect(typeof createContent).toBe('function');
  expect(typeof login).toBe('function');
  expect(fixturePath('broccoli.jpg')).toContain('fixtures');
});
