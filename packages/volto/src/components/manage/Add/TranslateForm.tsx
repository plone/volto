/**
 * The default form that adds a translation of an item.
 * @module components/manage/Add/TranslateForm
 */

import { useState } from 'react';
import isEmpty from 'lodash/isEmpty';
import { v4 as uuid } from 'uuid';
import { defineMessages, useIntl } from 'react-intl';
import { Grid, Menu } from 'semantic-ui-react';
import type { Content, JSONSchema, TranslateFormProps } from '@plone/types';

import AddForm, {
  getInitialBlocks,
  getInitialFormData,
} from '@plone/volto/components/manage/Add/AddForm';
import TranslationObject from '@plone/volto/components/manage/Multilingual/TranslationObject';
import {
  getBlocksFieldname,
  getBlocksLayoutFieldname,
} from '@plone/volto/helpers/Blocks/Blocks';
import { getLanguageIndependentFields } from '@plone/volto/helpers/Content/Content';
import langmap from '@plone/volto/helpers/LanguageMap/LanguageMap';
import BodyClass from '@plone/volto/helpers/BodyClass/BodyClass';

const messages = defineMessages({
  translateTo: {
    id: 'Translate to {lang}',
    defaultMessage: 'Translate to {lang}',
  },
});

type Blocks = Record<string, Record<string, any>>;

/**
 * The form data a translation starts with: a copy of the blocks of the item
 * being translated, and the values of its language independent fields.
 * @param {Object} options The type, its schema, the container and the item
 * being translated.
 * @returns {Object} The form data.
 */
export function getTranslationFormData({
  type,
  schema,
  content,
  translationObject,
}: {
  type: string;
  schema: JSONSchema;
  content?: TranslateFormProps['content'];
  translationObject: Content;
}): Record<string, any> {
  const blocksFieldname = getBlocksFieldname(schema.properties);
  const blocksLayoutFieldname = getBlocksLayoutFieldname(schema.properties);
  let [initialBlocks, initialBlocksLayout] = getInitialBlocks(type, schema);

  // Copy the blocks of the item being translated
  if (blocksFieldname && blocksLayoutFieldname) {
    const source = translationObject as Record<string, any>;
    const originalBlocks: Blocks = JSON.parse(
      JSON.stringify(source[blocksFieldname]),
    );
    const originalBlocksLayout: string[] = source[blocksLayoutFieldname].items;
    const blocks: Blocks = {};
    const layout: string[] = [];

    originalBlocksLayout.forEach((value) => {
      if (!isEmpty(originalBlocks[value])) {
        const newUid = uuid();
        layout.push(newUid);
        blocks[newUid] = originalBlocks[value];
        blocks[newUid].block = newUid;

        // Layout ID - keep a reference to the original block id within layout
        blocks[newUid]['@canonical'] = value;
      }
    });
    initialBlocks = blocks;
    initialBlocksLayout = layout;
  }

  // Copy the Language Independent Fields values from the to-be translated
  // content into the default values of the translated content Add form.
  const languageIndependentData: Record<string, any> = {};
  getLanguageIndependentFields(schema).forEach((field: string) => {
    languageIndependentData[field] = (translationObject as Record<string, any>)[
      field
    ];
  });

  const { parent, ...formData } = getInitialFormData({
    schema,
    content,
    initialBlocks,
    initialBlocksLayout,
  });
  return { ...formData, ...languageIndependentData, parent };
}

/**
 * The form that adds a translation of `translationObject` in `language`,
 * with the item being translated alongside. The `Add` view renders it when it
 * adds a translation, unless a form is registered as `TranslateForm` for the
 * type.
 * @function TranslateForm
 * @param {TranslateFormProps} props The props that the `Add` view gives.
 * @returns {JSX.Element} The form.
 */
const TranslateForm = (props: TranslateFormProps) => {
  const {
    type,
    schema,
    content,
    initialFormData,
    translationObject,
    language,
    pathname,
    visual,
  } = props;
  const intl = useIntl();
  const [formSelected, setFormSelected] = useState('addForm');
  const translateTo =
    (langmap as Record<string, { nativeName: string }>)[language]?.nativeName ||
    language;

  return (
    <>
      <BodyClass className="babel-view" />
      <Grid celled="internally" stackable columns={2} id="page-add-translation">
        <Grid.Column className="source-object">
          <TranslationObject
            translationObject={translationObject}
            schema={schema}
            pathname={pathname}
            visual={visual}
            isFormSelected={formSelected === 'translationObjectForm'}
            onSelectForm={() => setFormSelected('translationObjectForm')}
          />
        </Grid.Column>
        <Grid.Column>
          <div className="new-translation">
            <Menu pointing secondary attached tabular>
              <Menu.Item name={translateTo?.toUpperCase() || ''} active={true}>
                {intl.formatMessage(messages.translateTo, {
                  lang: translateTo || '',
                })}
              </Menu.Item>
            </Menu>
            <AddForm
              {...props}
              initialFormData={
                initialFormData ||
                getTranslationFormData({
                  type,
                  schema,
                  content,
                  translationObject,
                })
              }
              isFormSelected={formSelected === 'addForm'}
              onSelectForm={() => setFormSelected('addForm')}
            />
          </div>
        </Grid.Column>
      </Grid>
    </>
  );
};

export default TranslateForm;
