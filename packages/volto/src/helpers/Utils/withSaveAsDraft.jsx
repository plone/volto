import React from 'react';
import hoistNonReactStatics from 'hoist-non-react-statics';
import isEqual from 'react-fast-compare';
import isEmpty from 'lodash/isEmpty';
import pick from 'lodash/pick';
import jwtDecode from 'jwt-decode';
import { toast } from 'react-toastify';
import { useSelector } from 'react-redux';
import { useIntl, defineMessages } from 'react-intl';
import { useLocation } from 'react-router-dom';
import { Button } from 'semantic-ui-react';
import Icon from '@plone/volto/components/theme/Icon/Icon';
import Toast from '@plone/volto/components/manage/Toast/Toast';
import {
  draftKey,
  readDraft,
  removeDraft,
  writeDraft,
} from '@plone/volto/helpers/Utils/draftStorage';
import checkSVG from '@plone/volto/icons/check.svg';
import clearSVG from '@plone/volto/icons/clear.svg';

const messages = defineMessages({
  autoSaveFound: {
    id: 'Autosaved content found',
    defaultMessage: 'Autosaved content found',
  },
  loadData: {
    id: 'You have unsaved changes from {date}. Do you want to restore them?',
    defaultMessage:
      'You have unsaved changes from {date}. Do you want to restore them?',
  },
  loadExpiredData: {
    id: 'You have unsaved changes from {date}. Someone saved this content after that. Do you want to restore your changes over theirs?',
    defaultMessage:
      'You have unsaved changes from {date}. Someone saved this content after that. Do you want to restore your changes over theirs?',
  },
  restore: {
    id: 'Restore',
    defaultMessage: 'Restore',
  },
  discard: {
    id: 'Discard',
    defaultMessage: 'Discard',
  },
  autoSaveFailed: {
    id: 'Autosave failed',
    defaultMessage: 'Autosave failed',
  },
  storageFull: {
    id: 'The browser cannot store your changes. Save them before you leave this page.',
    defaultMessage:
      'The browser cannot store your changes. Save them before you leave this page.',
  },
});

function getDisplayName(WrappedComponent) {
  return WrappedComponent.displayName || WrappedComponent.name || 'Component';
}

/**
 * The fields of the schema that may be kept in the browser: not passwords.
 * @param {Object} schema
 * @returns {Array} Field names.
 */
const draftFields = (schema) =>
  Object.entries(schema?.properties || {})
    .filter(
      ([, field]) => field?.widget !== 'password' && field?.type !== 'password',
    )
    .map(([name]) => name);

const getToastId = (key) => `autosave-${key}`;

// Warn only once per page load when the browser cannot store drafts.
let storageWarningShown = false;

/**
 * Toast content with Restore and Discard buttons
 * @param {function} onRestore
 * @param {function} onDiscard
 * @param {string} userMessage
 * @returns
 */
const ConfirmAutoSave = ({ onRestore, onDiscard, userMessage }) => {
  const intl = useIntl();
  const restore = intl.formatMessage(messages.restore);
  const discard = intl.formatMessage(messages.discard);

  return (
    <div className="toast-box-center">
      <div>{userMessage}</div>
      <Button
        icon
        aria-label={restore}
        title={restore}
        className="save toast-box"
        onClick={onRestore}
      >
        <Icon
          name={checkSVG}
          size="24px"
          className="circled toast-box-blue-icon"
        />
      </Button>
      <Button
        icon
        aria-label={discard}
        title={discard}
        className="save toast-box"
        onClick={onDiscard}
      >
        <Icon
          name={clearSVG}
          size="24px"
          className="circled toast-box-blue-icon"
        />
      </Button>
    </div>
  );
};

const draftApi = ({ key, schema, intl, saveTimer, askTimer, pending }) => {
  const fields = draftFields(schema);
  const toastId = getToastId(key);

  const write = (data, modified) => {
    if (isEmpty(data)) {
      removeDraft(key);
    } else if (
      !writeDraft(key, { data, date: new Date().toISOString(), modified }) &&
      !storageWarningShown
    ) {
      storageWarningShown = true;
      toast.warning(
        <Toast
          warning
          title={intl.formatMessage(messages.autoSaveFailed)}
          content={intl.formatMessage(messages.storageFull)}
        />,
        { autoClose: false },
      );
    }
  };

  return {
    /**
     * Ask the editor whether to restore a draft that differs from the form.
     * @param {Object} formData The data in the form now.
     * @param {function} updateCallback Puts the draft's fields in the form.
     */
    checkSavedDraft(formData, updateCallback) {
      const draft = readDraft(key);
      if (!draft) return;
      const changes = pick(draft.data, fields);
      if (
        Object.keys(changes).every((field) =>
          isEqual(changes[field], formData?.[field]),
        )
      ) {
        // Nothing to restore, for example it was saved meanwhile.
        removeDraft(key);
        return;
      }
      // Keep these changes in the draft until the editor answers.
      pending.current = { key, data: changes, modified: draft.modified };
      // The add form mounts twice: ask once, for the last one.
      clearTimeout(askTimer.current?.id);
      askTimer.current = { key };
      askTimer.current.id = setTimeout(() => {
        const date = intl.formatDate(draft.date, {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        });
        const stale =
          draft.modified &&
          formData?.modified &&
          draft.modified !== formData.modified;
        const close = () => {
          pending.current = null;
          toast.dismiss(toastId);
        };
        toast.info(
          <Toast
            info
            title={intl.formatMessage(messages.autoSaveFound)}
            content={
              <ConfirmAutoSave
                onRestore={() => {
                  close();
                  updateCallback(changes);
                }}
                onDiscard={() => {
                  close();
                  removeDraft(key);
                }}
                userMessage={intl.formatMessage(
                  stale ? messages.loadExpiredData : messages.loadData,
                  { date },
                )}
              />
            }
          />,
          {
            toastId,
            autoClose: false,
            closeButton: false,
            closeOnClick: false,
            draggable: false,
          },
        );
      }, 300);
    },

    /**
     * Store the changed fields of the form, debounced.
     * @param {function} getChanges Returns the fields changed since the form
     *   was opened.
     * @param {string} modified `modified` of the content when it was opened.
     */
    onSaveDraft(getChanges, modified) {
      clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        const changes = pick(getChanges(), fields);
        if (pending.current?.key === key) {
          write(
            { ...pending.current.data, ...changes },
            pending.current.modified,
          );
        } else {
          write(changes, modified);
        }
      }, 300);
    },

    /**
     * Remove the draft: the editor saved or cancelled.
     */
    onCancelDraft() {
      clearTimeout(saveTimer.current);
      pending.current = null;
      toast.dismiss(toastId);
      removeDraft(key);
    },
  };
};

/**
 * Keeps the changes in a form with the `autosave` prop in the browser, per
 * user, and offers to restore them when the form is opened again.
 */
export default function withSaveAsDraft(options) {
  const { forwardRef } = options;

  return (WrappedComponent) => {
    function WithSaveAsDraft(props) {
      const { schema, type, pathname } = props;
      const intl = useIntl();
      const location = useLocation();
      const token = useSelector((state) => state.userSession?.token);
      const userId = React.useMemo(() => {
        try {
          return token ? jwtDecode(token).sub : null;
        } catch {
          return null;
        }
      }, [token]);
      const key =
        userId && schema
          ? draftKey(userId, `${pathname ?? location.pathname}:${type ?? ''}`)
          : null;
      const saveTimer = React.useRef();
      const askTimer = React.useRef();
      const pending = React.useRef(null);
      const api = React.useMemo(
        () =>
          key
            ? draftApi({ key, schema, intl, saveTimer, askTimer, pending })
            : {},
        [key, schema, intl],
      );
      React.useEffect(
        () => () => {
          // Only this key's question: when the schema arrives, the key
          // changes from null in the same update that asks the question.
          if (!key) return;
          if (askTimer.current?.key === key) clearTimeout(askTimer.current.id);
          if (pending.current?.key === key) pending.current = null;
          toast.dismiss(getToastId(key));
        },
        [key],
      );

      return (
        <WrappedComponent
          {...props}
          {...api}
          ref={forwardRef ? props.forwardedRef : null}
        />
      );
    }

    WithSaveAsDraft.displayName = `WithSaveAsDraft(${getDisplayName(
      WrappedComponent,
    )})`;

    const DraftWrappedComponent = forwardRef
      ? hoistNonReactStatics(
          React.forwardRef((props, ref) => (
            <WithSaveAsDraft {...props} forwardedRef={ref} />
          )),
          WrappedComponent,
        )
      : hoistNonReactStatics(WithSaveAsDraft, WrappedComponent);

    // Only forms with the `autosave` prop keep drafts.
    const WithOptionalSaveAsDraft = forwardRef
      ? hoistNonReactStatics(
          React.forwardRef((props, ref) => {
            const ComponentToRender = props.autosave
              ? DraftWrappedComponent
              : WrappedComponent;

            return <ComponentToRender {...props} ref={ref} />;
          }),
          WrappedComponent,
        )
      : hoistNonReactStatics((props) => {
          const ComponentToRender = props.autosave
            ? DraftWrappedComponent
            : WrappedComponent;

          return <ComponentToRender {...props} />;
        }, WrappedComponent);

    WithOptionalSaveAsDraft.displayName = `WithOptionalSaveAsDraft(${getDisplayName(
      WrappedComponent,
    )})`;

    return WithOptionalSaveAsDraft;
  };
}
