---
myst:
  html_meta:
    "description": "Replace the add, edit, and translate forms of a content type in Volto."
    "property=og:description": "Replace the add, edit, and translate forms of a content type in Volto."
    "property=og:title": "Customizing the forms of a content type"
    "keywords": "Volto, Plone, frontend, React, forms, add form, edit form, translation, content type"
---

# Customizing the forms of a content type

This guide shows you how to replace the add, edit, or translate form of one content type.
The other content types keep the default forms.

(customizing-forms-how-the-views-choose-a-form)=

## How the views choose a form

The `Add` view at `/add` and the `Edit` view at `/edit` load the item and its schema, lock it, save it, and render the toolbar.
To render the form itself, they look up a component in the registry by name, with the content type as its dependency.

| Form | Registered as | Rendered by | Default component |
|---|---|---|---|
| Add a new item | `AddForm` | the `Add` view | `@plone/volto/components/manage/Add/AddForm` |
| Add a translation | `TranslateForm` | the `Add` view, when it adds a translation | `@plone/volto/components/manage/Add/TranslateForm` |
| Edit an item | `EditForm` | the `Edit` view | `@plone/volto/components/manage/Edit/EditForm` |

When no form is registered for the content type, the view renders the default component.
Each form is registered separately.
You can replace only one of them.

(customizing-forms-register-a-form)=

## Register a form

Register the component with `config.registerComponent` in the configuration of your add-on or project.
Give the form name as `name` and the content type as `dependencies`.

```js
import EventEditForm from './components/EventEditForm';

export default function applyConfig(config) {
  config.registerComponent({
    name: 'EditForm',
    dependencies: ['Event'],
    component: EventEditForm,
  });
  return config;
}
```

You can also register the forms with {ref}`setContentType <set-content-type>`, with the `addForm`, `editForm`, and `translateForm` fields.

```js
config.setContentType({
  type: 'Event',
  editForm: EventEditForm,
});
```

(customizing-forms-write-a-form)=

## Write a form

A registered form receives the same props as the default one.
They are typed as `AddFormProps`, `TranslateFormProps`, and `EditFormProps` in `@plone/types`.

The simplest form wraps the default one and adds to it.
The following edit form shows a message above the default edit form of an event.

```tsx
import type { EditFormProps } from '@plone/types';
import { Message } from 'semantic-ui-react';
import EditForm from '@plone/volto/components/manage/Edit/EditForm';

const EventEditForm = (props: EditFormProps) => (
  <>
    <Message info>Check the dates of the event before you save it.</Message>
    <EditForm {...props} />
  </>
);

export default EventEditForm;
```

A form can also render the `Form` component from `@plone/volto/components/manage/Form` with its own props, for example another schema or other initial data.
In that case, pass the props of the view to `Form` as the default form does:

- Give `formRef` to `Form` as its `ref`.
  The {guilabel}`Save` button of the toolbar calls `formRef.current.onSubmit()`.
- Give `onSubmit` to `Form`.
  The view saves the data that `Form` submits, and shows the errors of the save through `requestError`.

```{important}
Without `formRef` as the `ref` of `Form`, the {guilabel}`Save` button of the toolbar does nothing.
```

(customizing-forms-translations)=

## Translations

The `Add` view renders the `TranslateForm` of the content type when it adds a translation, and the `AddForm` otherwise.
A form registered as `AddForm` does not change the form that adds a translation.

The default `TranslateForm` shows the item being translated beside the default add form.
It starts the new item with a copy of the blocks and the language independent fields of the item being translated.
A registered translate form receives the item being translated as `translationObject` and the language of the translation as `language`.

```{seealso}
-   {doc}`customizing-views`, to replace the view of a content type.
-   {ref}`set-content-type`, to configure a content type with one call.
```
