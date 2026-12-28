/**
 * The default form that adds an item.
 * @module components/manage/Add/AddForm
 */
import type { AddFormProps, JSONSchema } from '@plone/types';
type Blocks = Record<string, Record<string, any>>;
/**
 * The blocks a new item of a type starts with: the blocks of
 * `config.blocks.initialBlocks` for the type, replaced by the defaults of the
 * schema's blocks fields when the schema has them.
 * @param {string} type The content type.
 * @param {JSONSchema} schema The schema of the type.
 * @returns {Array} The blocks and the order of their ids, both undefined when
 * the type has no initial blocks.
 */
export declare function getInitialBlocks(type: string, schema: JSONSchema): [Blocks | undefined, string[] | undefined];
/**
 * The form data a new item starts with: its initial blocks, or the defaults
 * of the schema's blocks fields, and the container as its parent.
 * @param {Object} options The type, its schema, the container and the
 * initial blocks.
 * @returns {Object} The form data.
 */
export declare function getInitialFormData({ schema, content, initialBlocks, initialBlocksLayout, }: {
    schema: JSONSchema;
    content?: AddFormProps['content'];
    initialBlocks?: Blocks;
    initialBlocksLayout?: string[];
}): Record<string, any>;
/**
 * The form that adds an item of `type` to the container `content`. The `Add`
 * view renders it, unless a form is registered as `AddForm` for the type.
 * @function AddForm
 * @param {AddFormProps} props The props that the `Add` view gives.
 * @returns {JSX.Element} The form.
 */
declare const AddForm: ({ type, schema, content, initialFormData, formRef, onSubmit, requestError, loading, pathname, visual, isFormSelected, onSelectForm, history, location, token, }: AddFormProps) => import("react").JSX.Element;
export default AddForm;
