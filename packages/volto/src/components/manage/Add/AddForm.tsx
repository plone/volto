/**
 * The default form that adds an item.
 * @module components/manage/Add/AddForm
 */

import isEmpty from 'lodash/isEmpty';
import { v4 as uuid } from 'uuid';
import { defineMessages, useIntl } from 'react-intl';
import type { AddFormProps, JSONSchema } from '@plone/types';

import { Form } from '@plone/volto/components/manage/Form';
import {
  getBlocksFieldname,
  getBlocksLayoutFieldname,
} from '@plone/volto/helpers/Blocks/Blocks';
import {
  getSimpleDefaultBlocks,
  getDefaultBlocks,
} from '@plone/volto/helpers/Blocks/defaultBlocks';
import config from '@plone/volto/registry';

const messages = defineMessages({
  add: {
    id: 'Add {type}',
    defaultMessage: 'Add {type}',
  },
});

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
export function getInitialBlocks(
  type: string,
  schema: JSONSchema,
): [Blocks | undefined, string[] | undefined] {
  const blocksFieldname = getBlocksFieldname(schema.properties);
  const blocksLayoutFieldname = getBlocksLayoutFieldname(schema.properties);
  let initialBlocks: Blocks | undefined;
  let initialBlocksLayout: string[] | undefined;

  // Get initial blocks from local config, if any
  const initialContentTypeBlocks = config.blocks?.initialBlocks?.[type];
  if (initialContentTypeBlocks) {
    // Both helpers return null only when they are given no configuration.
    [initialBlocks, initialBlocksLayout] = (
      typeof initialContentTypeBlocks[0] === 'string'
        ? // Simple (legacy) default blocks definition
          getSimpleDefaultBlocks(initialContentTypeBlocks as string[])
        : getDefaultBlocks(initialContentTypeBlocks as object[])
    ) as [Blocks, string[]];
  }

  // Lookup initialBlocks and initialBlocksLayout within schema, if any
  const schemaBlocks = schema.properties[blocksFieldname]?.default;
  const schemaBlocksLayout =
    schema.properties[blocksLayoutFieldname]?.default?.items;

  if (!isEmpty(schemaBlocksLayout) && !isEmpty(schemaBlocks)) {
    const blocks: Blocks = {};
    const layout: string[] = [];
    schemaBlocksLayout.forEach((value: string) => {
      if (!isEmpty(schemaBlocks[value])) {
        const newUid = uuid();
        layout.push(newUid);
        blocks[newUid] = schemaBlocks[value];
        blocks[newUid].block = newUid;

        // Layout ID - keep a reference to the original block id within layout
        blocks[newUid]['@layout'] = value;
      }
    });
    initialBlocks = blocks;
    initialBlocksLayout = layout;
  }

  return [initialBlocks, initialBlocksLayout];
}

/**
 * The form data a new item starts with: its initial blocks, or the defaults
 * of the schema's blocks fields, and the container as its parent.
 * @param {Object} options The type, its schema, the container and the
 * initial blocks.
 * @returns {Object} The form data.
 */
export function getInitialFormData({
  schema,
  content,
  initialBlocks,
  initialBlocksLayout,
}: {
  schema: JSONSchema;
  content?: AddFormProps['content'];
  initialBlocks?: Blocks;
  initialBlocksLayout?: string[];
}): Record<string, any> {
  const blocksFieldname = getBlocksFieldname(schema.properties);
  const blocksLayoutFieldname = getBlocksLayoutFieldname(schema.properties);
  return {
    ...(blocksFieldname && {
      [blocksFieldname]:
        initialBlocks || schema.properties[blocksFieldname]?.default,
    }),
    ...(blocksLayoutFieldname && {
      [blocksLayoutFieldname]: {
        items:
          initialBlocksLayout ||
          schema.properties[blocksLayoutFieldname]?.default?.items,
      },
    }),
    parent: {
      '@id': content?.['@id'] || '',
    },
  };
}

/**
 * The form that adds an item of `type` to the container `content`. The `Add`
 * view renders it, unless a form is registered as `AddForm` for the type.
 * @function AddForm
 * @param {AddFormProps} props The props that the `Add` view gives.
 * @returns {JSX.Element} The form.
 */
const AddForm = ({
  type,
  schema,
  content,
  initialFormData,
  formRef,
  onSubmit,
  requestError,
  loading,
  pathname,
  visual,
  isFormSelected = true,
  onSelectForm,
  history,
  location,
  token,
}: AddFormProps) => {
  const intl = useIntl();

  const formData = (() => {
    if (initialFormData) {
      return initialFormData;
    }
    const [initialBlocks, initialBlocksLayout] = getInitialBlocks(type, schema);
    return getInitialFormData({
      schema,
      content,
      initialBlocks,
      initialBlocksLayout,
    });
  })();

  return (
    <div id="page-add">
      <Form
        ref={formRef}
        key="translated-or-new-content-form"
        navRoot={(content?.['@components'] as any)?.navroot?.navroot || {}}
        schema={schema}
        type={type}
        formData={formData}
        requestError={requestError}
        onSubmit={onSubmit}
        hideActions
        pathname={pathname}
        visual={visual}
        title={
          schema?.title
            ? intl.formatMessage(messages.add, { type: schema.title })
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
    </div>
  );
};

export default AddForm;
