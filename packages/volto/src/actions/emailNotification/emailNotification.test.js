import { emailNotification } from './emailNotification';
import { EMAIL_NOTIFICATION } from '@plone/volto/constants/ActionTypes';

describe('Send email notification', () => {
  describe('emailNotification', () => {
    it('should create an action to send a mail notification', () => {
      const action = emailNotification();

      expect(action.type).toEqual(EMAIL_NOTIFICATION);
      expect(action.request.op).toEqual('post');
      expect(action.request.path).toEqual('/@email-notification');
      expect(action.request.data).toEqual({
        from: undefined,
        message: undefined,
        name: undefined,
        subject: undefined,
      });
    });

    it('should send extra fields, such as a honeypot field', () => {
      const action = emailNotification('john@doe.com', 'Hi', 'John', 'Hello', {
        protected_1: 'https://spam.example.org',
      });

      expect(action.request.data).toEqual({
        from: 'john@doe.com',
        message: 'Hi',
        name: 'John',
        subject: 'Hello',
        protected_1: 'https://spam.example.org',
      });
    });
  });
});
