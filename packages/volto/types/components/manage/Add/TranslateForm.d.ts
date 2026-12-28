/**
 * The default form that adds a translation of an item.
 * @module components/manage/Add/TranslateForm
 */
import type { Content, JSONSchema, TranslateFormProps } from '@plone/types';
/**
 * The form data a translation starts with: a copy of the blocks of the item
 * being translated, and the values of its language independent fields.
 * @param {Object} options The type, its schema, the container and the item
 * being translated.
 * @returns {Object} The form data.
 */
export declare function getTranslationFormData({ type, schema, content, translationObject, }: {
    type: string;
    schema: JSONSchema;
    content?: TranslateFormProps['content'];
    translationObject: Content;
}): Record<string, any>;
/**
 * The form that adds a translation of `translationObject` in `language`,
 * with the item being translated alongside. The `Add` view renders it when it
 * adds a translation, unless a form is registered as `TranslateForm` for the
 * type.
 * @function TranslateForm
 * @param {TranslateFormProps} props The props that the `Add` view gives.
 * @returns {JSX.Element} The form.
 */
declare const TranslateForm: (props: TranslateFormProps) => import("react").JSX.Element;
export default TranslateForm;
