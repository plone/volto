/**
 * The default form that edits an item.
 * @module components/manage/Edit/EditForm
 */

import { defineMessages, useIntl } from 'react-intl';
import type { EditFormProps } from '@plone/types';

import { Form } from '@plone/volto/components/manage/Form';

const messages = defineMessages({
  edit: {
    id: 'Edit {title}',
    defaultMessage: 'Edit {title}',
  },
});

/**
 * The form that edits `content`. The `Edit` view renders it, unless a form is
 * registered as `EditForm` for the type of the item.
 * @function EditForm
 * @param {EditFormProps} props The props that the `Edit` view gives.
 * @returns {JSX.Element} The form.
 */
const EditForm = ({
  content,
  schema,
  formRef,
  onSubmit,
  requestError,
  loading,
  pathname,
  visual,
  isFormSelected,
  onSelectForm,
  history,
  location,
  token,
}: EditFormProps) => {
  const intl = useIntl();

  // The view renders this form before the item and its schema are loaded.
  return (
    <Form
      isEditForm
      ref={formRef}
      navRoot={(content?.['@components'] as any)?.navroot?.navroot || {}}
      schema={schema}
      type={content?.['@type']}
      formData={content}
      requestError={requestError}
      onSubmit={onSubmit}
      hideActions
      pathname={pathname}
      visual={visual}
      title={
        schema?.title
          ? intl.formatMessage(messages.edit, { title: schema.title })
          : null
      }
      loading={loading}
      isFormSelected={isFormSelected}
      onSelectForm={onSelectForm}
      global
      // Properties to pass to the BlocksForm to match the View ones
      history={history}
      location={location}
      token={token}
    />
  );
};

export default EditForm;
