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
}
