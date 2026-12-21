import React from 'react';
import { RealStoreWrapper as Wrapper } from '@plone/volto/storybook';
import { schema } from '../Add/AddForm.stories';
import EditForm from './EditForm';

const content = {
  '@id': '/page',
  '@type': 'Document',
  title: 'A page',
  description: 'The page being edited.',
  subjects: ['plone'],
};

function StoryComponent(args) {
  return (
    <Wrapper customStore={{}}>
      <EditForm
        content={content}
        schema={schema}
        formRef={React.createRef()}
        onSubmit={() => {}}
        pathname="/page/edit"
        visual={false}
        isFormSelected
        {...args}
      />
    </Wrapper>
  );
}

export const Default = StoryComponent.bind({});
Default.args = {};

export const WithError = StoryComponent.bind({});
WithError.args = {
  requestError: 'The item is locked.',
};

export default {
  title: 'Public components/Forms/Edit Form',
  component: EditForm,
  decorators: [
    (Story) => (
      <div className="ui segment" style={{ width: '900px' }}>
        <Story />
      </div>
    ),
  ],
  argTypes: {
    requestError: {
      description: 'The error of the last save',
    },
  },
};
