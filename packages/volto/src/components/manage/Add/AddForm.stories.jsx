import React from 'react';
import { RealStoreWrapper as Wrapper } from '@plone/volto/storybook';
import AddForm from './AddForm';

export const schema = {
  title: 'Page',
  fieldsets: [
    {
      id: 'default',
      title: 'Default',
      fields: ['title', 'description', 'subjects'],
    },
  ],
  properties: {
    title: { title: 'Title', type: 'string' },
    description: {
      title: 'Summary',
      type: 'string',
      widget: 'textarea',
    },
    subjects: {
      title: 'Tags',
      type: 'array',
      items: { type: 'string' },
      widget: 'token',
      multilingual_options: { language_independent: true },
    },
  },
  required: ['title'],
};

function StoryComponent(args) {
  return (
    <Wrapper customStore={{}}>
      <AddForm
        type="Document"
        schema={schema}
        content={{ '@id': '/folder' }}
        formRef={React.createRef()}
        onSubmit={() => {}}
        pathname="/folder/add"
        visual={false}
        {...args}
      />
    </Wrapper>
  );
}

export const Default = StoryComponent.bind({});
Default.args = {};

export const WithInitialFormData = StoryComponent.bind({});
WithInitialFormData.args = {
  initialFormData: {
    title: 'A copied page',
    description: 'The form starts with this data.',
  },
};

export const WithError = StoryComponent.bind({});
WithError.args = {
  requestError: 'The title is required.',
};

export default {
  title: 'Public components/Forms/Add Form',
  component: AddForm,
  excludeStories: ['schema'],
  decorators: [
    (Story) => (
      <div className="ui segment" style={{ width: '900px' }}>
        <Story />
      </div>
    ),
  ],
  argTypes: {
    initialFormData: {
      description: 'The data the form starts with, instead of the defaults',
    },
    requestError: {
      description: 'The error of the last save',
    },
  },
};
