import React from 'react';
import { RealStoreWrapper as Wrapper } from '@plone/volto/storybook';
import { schema } from './AddForm.stories';
import TranslateForm from './TranslateForm';

const translationObject = {
  '@id': '/en/page',
  '@type': 'Document',
  title: 'A page',
  description: 'The page being translated.',
  subjects: ['plone', 'volto'],
  language: { token: 'en', title: 'English' },
};

function StoryComponent(args) {
  return (
    <Wrapper customStore={{}}>
      <TranslateForm
        type="Document"
        schema={schema}
        content={{ '@id': '/de' }}
        translationObject={translationObject}
        language="de"
        formRef={React.createRef()}
        onSubmit={() => {}}
        pathname="/de/add"
        visual={false}
        {...args}
      />
    </Wrapper>
  );
}

export const Default = StoryComponent.bind({});
Default.args = {};

export const ToAnotherLanguage = StoryComponent.bind({});
ToAnotherLanguage.args = {
  language: 'pt-br',
  content: { '@id': '/pt-br' },
  pathname: '/pt-br/add',
};

export default {
  title: 'Public components/Forms/Translate Form',
  component: TranslateForm,
  decorators: [
    (Story) => (
      <div className="ui segment" style={{ width: '1200px' }}>
        <Story />
      </div>
    ),
  ],
  argTypes: {
    language: {
      description: 'The language code of the translation',
    },
  },
};
