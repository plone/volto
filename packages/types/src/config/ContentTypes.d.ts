import type { Content } from '../content';
import type { History, Location } from '../router';
import type { JSONSchema } from './Blocks';

/**
 * The props that the `Add` and `Edit` views give to a form of a content
 * type, whether it is the default one or one registered for the type.
 */
export interface ContentFormProps {
  /**
   * The schema of the content type.
   */
  schema: JSONSchema;
  /**
   * The path of the view, such as `/news/edit` or `/news/add`.
   */
  pathname: string;
  /**
   * The ref that the view's Save button submits through: it calls
   * `formRef.current.onSubmit()`. Give it to the `Form` component as its
   * `ref`.
   */
  formRef: React.Ref<any>;
  /**
   * Saves the item. `Form` calls it with the data of the form.
   */
  onSubmit: (data: Record<string, any>) => void;
  /**
   * The error of the last save, if it failed.
   */
  requestError?: string | null;
  /**
   * Whether the item is being saved.
   */
  loading?: boolean;
  /**
   * Whether the item is edited with blocks.
   */
  visual: boolean;
  /**
   * Whether the form is the selected one, when the view shows more than one.
   */
  isFormSelected?: boolean;
  /**
   * Selects the form, when the view shows more than one.
   */
  onSelectForm?: () => void;
  history?: History;
  location?: Location;
  token?: string | null;
}

/**
 * The props of the form that adds an item, registered as `AddForm`.
 */
export interface AddFormProps extends ContentFormProps {
  /**
   * The content type of the new item.
   */
  type: string;
  /**
   * The container the item is added to.
   */
  content?: Content | null;
  /**
   * The data the form starts with. When it is given, it replaces the initial
   * blocks and the defaults of the schema.
   */
  initialFormData?: Record<string, any>;
}

/**
 * The props of the form that adds a translation of an item, registered as
 * `TranslateForm`.
 */
export interface TranslateFormProps extends AddFormProps {
  /**
   * The item being translated.
   */
  translationObject: Content;
  /**
   * The language code of the translation.
   */
  language: string;
}

/**
 * The props of the form that edits an item, registered as `EditForm`.
 */
export interface EditFormProps extends ContentFormProps {
  /**
   * The edited item.
   */
  content: Content;
}

/**
 * The options of `config.setContentType`. Only `type` is required. A field
 * that is left out keeps the value the registry already has for it.
 */
export interface SetContentTypeOptions {
  /**
   * The content type, such as `Video`.
   */
  type: string;
  /**
   * The view component of the content type. Written to
   * `config.views.contentTypesViews`.
   */
  view?: React.ComponentType<any>;
  /**
   * The icon of the content type. Written to `config.settings.contentIcons`.
   */
  icon?: string;
  /**
   * The blocks a new item of the content type starts with: block types, or
   * block data with `@type`. Written to `config.blocks.initialBlocks`.
   */
  initialBlocks?: string[] | Array<{ '@type': string } & Record<string, any>>;
  /**
   * The block type selected when the form of the content type opens. Written
   * to `config.blocks.initialBlocksFocus`.
   */
  initialBlocksFocus?: string;
  /**
   * Whether links to the content download the file. `true` adds the type to
   * `config.settings.downloadableObjects` and removes it from
   * `viewableInBrowserObjects`; `false` removes it from
   * `downloadableObjects`.
   */
  downloadable?: boolean;
  /**
   * Whether links to the content open the file in the browser. `true` adds
   * the type to `config.settings.viewableInBrowserObjects` and removes it
   * from `downloadableObjects`; `false` removes it from
   * `viewableInBrowserObjects`.
   */
  viewableInBrowser?: boolean;
  /**
   * The form that adds an item of the content type. Registered as the
   * `AddForm` component, with the type as its dependency.
   */
  addForm?: React.ComponentType<AddFormProps>;
  /**
   * The form that edits an item of the content type. Registered as the
   * `EditForm` component, with the type as its dependency.
   */
  editForm?: React.ComponentType<EditFormProps>;
  /**
   * The form that adds a translation of an item of the content type.
   * Registered as the `TranslateForm` component, with the type as its
   * dependency.
   */
  translateForm?: React.ComponentType<TranslateFormProps>;
}
