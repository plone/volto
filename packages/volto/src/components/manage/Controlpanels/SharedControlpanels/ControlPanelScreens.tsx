import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { I18nProvider } from 'react-aria-components';
import { useIntl } from 'react-intl';
import { useHistory } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  ControlPanelsProvider,
  ControlPanelsScope,
  translationFromIntl,
  type Notify,
  type TranslateFunction,
  type UseBlocker,
} from '@plone/controlpanels';
import '@plone/controlpanels/dist/controlpanels.css';
import Toast from '@plone/volto/components/manage/Toast/Toast';
import { addSubpathPrefix } from '@plone/volto/helpers/Url/Url';

/**
 * Holds back navigation with history's `block`, in the shape the control
 * panels expect.
 */
const useHistoryBlocker: UseBlocker = (shouldBlock) => {
  const history = useHistory();
  const [next, setNext] = useState<string | null>(null);
  const shouldBlockRef = useRef(shouldBlock);
  shouldBlockRef.current = shouldBlock;
  const proceeding = useRef(false);

  useEffect(
    () =>
      history.block((location) => {
        if (proceeding.current) return undefined;
        if (!shouldBlockRef.current(location.pathname)) return undefined;
        setNext(`${location.pathname}${location.search}`);
        return false;
      }),
    [history],
  );

  return {
    isBlocked: next !== null,
    proceed: () => {
      if (next === null) return;
      proceeding.current = true;
      setNext(null);
      history.push(next);
      proceeding.current = false;
    },
    cancel: () => setNext(null),
  };
};

/**
 * Quotes the braces that aren't a `{{placeholder}}`, such as the `${title}` of
 * the content rules: they're text, and react-intl would look for a value.
 */
const quoteBraces = (text: string) =>
  text.replace(/\{\{\s*\w+\s*\}\}|\{[^{}]*\}/g, (braces) =>
    braces.startsWith('{{') ? braces : `'${braces}'`,
  );

/**
 * Connects the screens of `@plone/controlpanels` to Volto: its router,
 * react-intl and its toasts. Each control panel adds its driver inside. The
 * screens' styles are scoped to `ControlPanelsScope`, and their dates follow
 * the site's language, not the browser's.
 */
export default function ControlPanelScreens({
  children,
}: {
  children: ReactNode;
}) {
  const intl = useIntl();
  const history = useHistory();
  const navigate = useCallback((path: string) => history.push(path), [history]);

  // The package's messages are in Volto's catalogs, under their own ids
  // (`controlpanels.…`, see `controlpanelsMessages.ts`).
  const t = useMemo<TranslateFunction>(() => {
    const translate = translationFromIntl(intl);
    return (key, options) =>
      translate(key, {
        ...options,
        defaultValue:
          options?.defaultValue && quoteBraces(options.defaultValue),
      });
  }, [intl]);

  const notify = useCallback<Notify>(({ title, description, variant }) => {
    const show = variant === 'error' ? toast.error : toast.success;
    show(
      <Toast
        success={variant !== 'error'}
        error={variant === 'error'}
        title={title}
        content={description}
      />,
    );
  }, []);

  return (
    <I18nProvider locale={intl.locale}>
      <ControlPanelsScope>
        <ControlPanelsProvider
          navigate={navigate}
          useHref={addSubpathPrefix}
          t={t}
          notify={notify}
          useBlocker={useHistoryBlocker}
        >
          {children}
        </ControlPanelsProvider>
      </ControlPanelsScope>
    </I18nProvider>
  );
}
