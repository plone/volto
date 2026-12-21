/**
 * The default form that edits an item.
 * @module components/manage/Edit/EditForm
 */
import type { EditFormProps } from '@plone/types';
/**
 * The form that edits `content`. The `Edit` view renders it, unless a form is
 * registered as `EditForm` for the type of the item.
 * @function EditForm
 * @param {EditFormProps} props The props that the `Edit` view gives.
 * @returns {JSX.Element} The form.
 */
declare const EditForm: ({ content, schema, formRef, onSubmit, requestError, loading, pathname, visual, isFormSelected, onSelectForm, history, location, token, }: EditFormProps) => import("react").JSX.Element;
export default EditForm;
