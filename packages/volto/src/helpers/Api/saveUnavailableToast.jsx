import React from 'react';
import { toast } from 'react-toastify';
import Toast from '@plone/volto/components/manage/Toast/Toast';
import { saveUnavailableMessage } from '@plone/volto/helpers/Api/saveUnavailable';

/**
 * Show or update the toast for a save that failed because Plone or Volto is
 * down.  An open toast is updated in place: dismissing it and showing a new
 * one in the same tick brings the old one back (react-toastify 5).
 * @param {Object} error The error of the save request.
 * @param {Object} intl The intl object.
 * @param {string} toastId The id this function returned last time, if any.
 * @returns {string} The id of the toast.
 */
export function showSaveUnavailableToast(error, intl, toastId) {
  const { title, content } = saveUnavailableMessage(error, intl);
  const render = <Toast error title={title} content={content} />;
  if (toastId && toast.isActive(toastId)) {
    toast.update(toastId, { render, autoClose: false });
    return toastId;
  }
  return toast.error(render, { autoClose: false });
}
