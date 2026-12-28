# @plone/volto-slate Release Notes

<!-- Do *NOT* add new change log entries to this file.
     Instead create a file in the news directory.
     For helpful instructions, see:
     https://6.docs.plone.org/contributing/index.html#change-log-entry
-->

<!-- towncrier release notes start -->

## 19.2.3 (2026-12-21)

### Bugfix

- Fixed an intermittent `TypeError: Cannot read properties of null (reading 'length')` crash when pressing Enter in a text block while the Slate editor has no selection, for example right after cutting a block. @wesleybl [#insert-break-null-selection](https://github.com/plone/volto/issues/insert-break-null-selection)
- Fixed a crash of the slash menu of the text block when pressing Enter after typing a filter that matched no blocks. @sneridagh [#8560](https://github.com/plone/volto/issues/8560)

### Internal

- Upgraded {program}`react-intersection-observer` to version 11.0.1. @davisagli [#8481](https://github.com/plone/volto/issues/8481)

## 19.2.2 (2026-12-07)

### Bugfix

- Removed headings from the Tab order: linked headings get `tabindex="-1"` instead of `"0"`, so they can still receive focus from a table of contents link. @jladage [#8570](https://github.com/plone/volto/issues/8570)

## 19.2.1 (2026-11-16)

### Feature

- Documented the table block (`slateTable`) in a `docs.block.md` file, with the structure of its `table` object, its rows and cells, the Slate value of each cell and its settings, plus a complete example. The `/@blocks-schema` endpoint and the reference docs now describe it. @ericof [#8531](https://github.com/plone/volto/issues/8531)

## 19.2.0 (2026-10-27)

### Feature

- Documented the text block and the format of its `value` in a `docs.block.md` file, for the `/@blocks-schema` endpoint and reference docs. @sneridagh [#8023](https://github.com/plone/volto/issues/8023)

### Bugfix

- Fixed the anchor of a heading being built from its indexed plaintext, which broke it when the heading contained inline formatting or a link. The anchor is now built from the text of the heading as it is rendered, and is also reported as the third element of the block's `tocEntry`. @Somilg11 [#8340](https://github.com/plone/volto/issues/8340)

## 19.1.0 (2026-10-07)

### Feature

- Move table row and column insertion and deletion controls to a floating menu above the currently selected row. @r4-rahul123 [#8409](https://github.com/plone/volto/issues/8409)

### Bugfix

- Ignore keydown events in the Slate editor while an IME composition is active, so confirming a Japanese/Chinese/Korean conversion with Enter (or navigating candidates with arrow keys) is no longer misinterpreted as a keyboard shortcut or block navigation. @terapyon [#8348](https://github.com/plone/volto/issues/8348)

### Internal

- The `release` scripts now take the GitHub token from `gh auth token` when `GITHUB_TOKEN` is not set, and run `towncrier` with `uvx` instead of `pipx`. @sneridagh 

## 19.0.5 (2026-09-03)

### Bugfix

- Fixed cursor position lost when clicking on a Slate block in edit, causing the cursor to jump to the start of the text. @wesleybl [#8402](https://github.com/plone/volto/issues/8402)

## 19.0.4 (2026-07-16)

### Bugfix

- Fix Backspace behaving erratically near a styled or link text and fix cursor position after merging two same-type slate blocks via Backspace. @avoinea [#8347](https://github.com/plone/volto/issues/8347)

## 19.0.3 (2026-07-01)

### Bugfix

- Fixed unintended form submission triggered by table block buttons. @ilariamassa96 [#8330](https://github.com/plone/volto/issues/8330)

## 19.0.2 (2026-05-28)

### Bugfix

- Fixed `redux-mock-store` used in production. @sneridagh 

### Internal

- Update devDependency: `@testing-library/react` 16.3.2. @wesleybl [#8294](https://github.com/plone/volto/issues/8294)

## 19.0.1 (2026-05-28)

### Documentation

- Document running `make install` and committing {file}`pnpm-lock.yaml` when changing dependencies. @Manik-Khajuria-5 [#7944](https://github.com/plone/volto/issues/7944)

## 19.0.0 (2026-05-19)

### Internal

- Release Volto 19.0.0 final. @sneridagh 

## 19.0.0-alpha.19 (2026-05-19)

### Feature

- Update translations. @erral [#8194](https://github.com/plone/volto/issues/8194)

## 19.0.0-alpha.17 (2026-05-12)

### Internal

- Refactored the `TableBlockEdit` component from a class-based component to a modern functional component using React hooks. @Manik-Khajuria-5 [#7760](https://github.com/plone/volto/issues/7760)

## 19.0.0-alpha.16 (2026-05-07)

### Documentation

- Added package-specific `AGENTS.md` contributor guidance for `@plone/volto-slate` maintainers. 

## 19.0.0-alpha.15 (2026-04-27)

### Bugfix

- Added Romanian translations for the `@plone/volto-slate` core addon catalog. @avoinea 

### Internal

- Update dependency: `uuid` 14.0.0. @davisagli 

## 19.0.0-alpha.14 (2026-04-09)

### Breaking

- Change hotkey for strikethrough text to Ctrl+Shift+X / Cmd+Shift+X. @MAX-786 [#4196](https://github.com/plone/volto/issues/4196)

### Bugfix

- fix LinkEditor not opening from SlateEditor @CannedShroud [#4130](https://github.com/plone/volto/issues/4130)

### Internal

- Update devDependency: release-it 19.2.4. @davisagli 

## 19.0.0-alpha.13 (2026-03-31)

### Internal

- Run volto-slate test suite as part of the Vitest multi-project setup. @Abhishek-17h [#7892](https://github.com/plone/volto/issues/7892)
- Remove devDependency babel-plugin-transform-class-properties (now
  @babel/plugin-transform-class-properties, which is included in
  @babel/preset-env). @davisagli 
- Update dependency: lodash 4.17.23. @davisagli 
- Update devDependency: jsdom 28.1.0. @davisagli 

## 19.0.0-alpha.12 (2026-03-02)

### Bugfix

- Fix error in HtmlSlateWidget when rendering elements that need i18n. @davisagli [#7889](https://github.com/plone/volto/issues/7889)

## 19.0.0-alpha.11 (2026-02-20)

### Breaking

- Table block is now responsive and can scroll horizontally for non-fixed tables. @sneridagh [#7916](https://github.com/plone/volto/issues/7916)

## 19.0.0-alpha.10 (2026-02-12)

### Bugfix

- Use Slate Table block when pasting tables snippets (instead of deprecated DraftJS) @cekk [#7865](https://github.com/plone/volto/issues/7865)

## 19.0.0-alpha.9 (2025-12-08)

### Feature

- cross language support and umlaut fix for slash menu @Tishasoumya-02 [#7657](https://github.com/plone/volto/issues/7657)

## 19.0.0-alpha.8 (2025-11-19)

### Bugfix

- Avoid errors when deleting at the end of a Slate block with an empty Slate block after it and remove the empty block instead. @aryan7081 [#7263](https://github.com/plone/volto/issues/7263)

## 19.0.0-alpha.7 (2025-11-10)

### Bugfix

- Ensure Delete at end of a text block merges the next text block and removes it; if the next block is non-text (e.g., Description), do nothing. @aryan7081 [#7263](https://github.com/plone/volto/issues/7263)

## 19.0.0-alpha.6 (2025-10-21)

### Bugfix

- Fix Backspace at start of a text block: merge current block into previous inline (no extra newline), delete the current block, and place the caret before the first character of the merged content. Also handle Enter immediately after such inline merge by splitting back into two blocks. @aryan7081 [#7373](https://github.com/plone/volto/issues/7373)

### Internal

- Update slate libraries. @sneridagh [#7477](https://github.com/plone/volto/issues/7477)

## 19.0.0-alpha.5 (2025-09-29)

### Feature

- Replace img tags with Image component. @wesleybl [#7363](https://github.com/plone/volto/issues/7363)

## 19.0.0-alpha.4 (2025-08-25)

### Internal

- Update @testing-library/react to 14.3.1. @wesleybl [#7260](https://github.com/plone/volto/issues/7260)

## 19.0.0-alpha.3 (2025-06-25)

### Bugfix

- Correct `README.md`. Set the correct value of the constant `TFOOT` to `tfoot`, instead of `tbody`. Serve `tabIndex` prop with a number instead of a string. @silviubogan [#7179](https://github.com/plone/volto/issues/7179)
- This is a fix for "Cannot find a descendant at path [...]" error. In certain cases (e.g., after merging blocks via Backspace), 
  editor.selection may temporarily point to a path that no longer exists. 
  This causes Editor.nodes() to throw an exception. Wrapping it in try/catch prevents crashes and hides the inline toolbar gracefully. 
  Reproducible scenario: text block with bullet list → new text block → write a word → go to first position of letters → Backspace → crash.
  @tomschall [#7203](https://github.com/plone/volto/issues/7203)

## 19.0.0-alpha.2 (2025-05-20)

### Feature

- Improve accessibility for sortable table headers in table block. @kreafox [#6358](https://github.com/plone/volto/issues/6358)

## 19.0.0-alpha.1 (2025-05-16)

### Internal

- Use `classnames` 2.5.1 @sneridagh [#6826](https://github.com/plone/volto/issues/6826)

## 19.0.0-alpha.0 (2025-04-12)

### Bugfix

- Call `initialValue` consistently by passing `null` instead of `{}` to `blocksConfig`. @Abhishek-17h [#6952](https://github.com/plone/volto/issues/6952)

## 18.2.3 (2025-03-07)

### Bugfix

- To ensure accessibility, an `aria-labelledby` attribute was added to the editable part of the `Slate` component. @Wagner3UB [#6803](https://github.com/plone/volto/issues/6803)

## 18.2.2 (2025-02-08)

### Bugfix

- In `RichTextWidget` and `HtmlSlateWidget`, fix breaking a list by typing Enter. @nileshgulia1 [#6570](https://github.com/plone/volto/issues/6570)

### Internal

- Remove hard dependencies on `react`, move to `peerDependencies` @sneridagh [#6728](https://github.com/plone/volto/issues/6728)

## 18.2.1 (2025-01-31)

### Bugfix

- Pass `intl` object to `initialValue` function. @wesleybl [#6529](https://github.com/plone/volto/issues/6529)

## 18.2.0 (2025-01-24)

### Feature

- Fixed keyboard shortcuts for typing headings using Markdown notation. @Shyam-Raghuwanshi [#6588](https://github.com/plone/volto/issues/6588)

## 18.1.0 (2025-01-11)

### Feature

- Added Italian translations. @giuliaghisini [#6563](https://github.com/plone/volto/issues/6563)

## 18.0.4 (2024-12-12)

### Bugfix

- Stylelint in less file. @sneridagh [#6409](https://github.com/plone/volto/issues/6409)

## 18.0.3 (2024-12-09)

### Internal

- Fix extension in files containing JSX. @sneridagh [#6520](https://github.com/plone/volto/issues/6520)

## 18.0.2 (2024-12-08)

### Internal

- Removed all imports from barrel files for components, actions, helpers, hooks and lodash. @pnicolli [#6509](https://github.com/plone/volto/issues/6509)

## 18.0.1 (2024-11-11)

### Feature

- Update Dutch translations. @fredvd [#6476](https://github.com/plone/volto/issues/6476)

## 18.0.0 (2024-10-31)

### Internal

- Release 18.0.0 final @sneridagh 

## 18.0.0-alpha.20 (2024-10-30)

### Bugfix

- Fix slight CSS lint violation in volto-slate @sneridagh [#6444](https://github.com/plone/volto/issues/6444)

## 18.0.0-alpha.19 (2024-10-03)

### Feature

- Update Brazilian Portuguese translations. @ericof [#6292](https://github.com/plone/volto/issues/6292)

### Bugfix

- Fetch `user` before pass it to the `restricted` function of the block settings. @wesleybl [#6293](https://github.com/plone/volto/issues/6293)

## 18.0.0-alpha.18 (2024-09-13)

### Feature

- Pass `user`, `navRoot` and `contentType` objects to the `restricted` function of the block settings. @wesleybl [#6264](https://github.com/plone/volto/issues/6264)

## 18.0.0-alpha.17 (2024-07-05)

### Feature

- Use the unused `toggleButton` prop in `PositionedToolbar` to render the toolbar in a different `portal` target falling back to `document.body` if `toggleButton` is not provided. @ichim-david

  When `toggleButton` is provided as a `portal` target, allow negative left positioning except when the target is `document.body` to prevent the toolbar going off-screen and avoid breaking changes. @ichim-david [#6159](https://github.com/plone/volto/issues/6159)

## 18.0.0-alpha.16 (2024-07-03)

### Internal

- Fix dependencies for the package @sneridagh [#6148](https://github.com/plone/volto/issues/6148)

## 18.0.0-alpha.15 (2024-06-28)

### Internal

- Add proper dependencies to `volto-slate`. @sneridagh [#6130](https://github.com/plone/volto/issues/6130)

## 18.0.0-alpha.14 (2024-06-26)

### Feature

- Added `link-form-container` styles for `AddLinkForm` component. @ichim-david [#5607](https://github.com/plone/volto/issues/5607)
- Handle breakList in DetachedTextBlockEditor. @giuliaghisini [#6106](https://github.com/plone/volto/issues/6106)

### Bugfix

- In the Slate text block, the markup shortcuts for heading and blockquote work again. @kHAPPY2004 [#5452](https://github.com/plone/volto/issues/5452)
- When pasting an image into a Slate block, now only an image block is created, instead of both a Slate block and an image block. @aryan7081 [#5818](https://github.com/plone/volto/issues/5818)

### Internal

- Rename files with wrong extension `js->jsx` when they contain JSX. @sneridagh [#6114](https://github.com/plone/volto/issues/6114)

## 18.0.0-alpha.13 (2024-06-13)

### Bugfix

- Fix removal of slate formatting applied to text when toggling the list buttons @robgietema [#6080](https://github.com/plone/volto/issues/6080)

## 18.0.0-alpha.12 (2024-04-23)

### Bugfix

- In the Slate text block, the markup shortcuts for bold, italic and strikethrough work again. @kHAPPY2004 [#5605](https://github.com/plone/volto/issues/5605)

### Internal

- Update imports to work with the new code split components in Volto. @pnicolli [#5295](https://github.com/plone/volto/issues/5295)

## 18.0.0-alpha.11 (2024-04-03)

### Bugfix

- Fix removing an element in slate when cursor is at the end of the element to be removed; Fix losing selection when adding an element. @razvanMiu [#5928](https://github.com/plone/volto/issues/5928)

## 18.0.0-alpha.10 (2024-03-14)

### Breaking

- Remove legacy `text`, `table` and `hero` blocks based in `draftJS` @sneridagh [#5846](https://github.com/plone/volto/issues/5846)

### Bugfix

- Fix other occurrences of mutable (referenced) objects when assigning the default inner `blocksConfig` object for the `grid` block, pass by value instead. sneridagh [#5859](https://github.com/plone/volto/issues/5859)

### Internal

- Fix CSS lint @sneridagh [#5849](https://github.com/plone/volto/issues/5849)

## 18.0.0-alpha.9 (2024-03-02)

### Internal

- Update dependencies @sneridagh [#5815](https://github.com/plone/volto/issues/5815)

## 18.0.0-alpha.8 (2024-03-01)

### Feature

- Upgrade Volto core to use React 18.2.0 @sneridagh [#3221](https://github.com/plone/volto/issues/3221)

## 18.0.0-alpha.7 (2024-02-22)

### Bugfix

- Fix sidebar form update. @robgietema [#5779](https://github.com/plone/volto/issues/5779)

## 18.0.0-alpha.6 (2024-01-25)

### Bugfix

- Fix code button in slate. @pbauer [#5668](https://github.com/plone/volto/issues/5668)

## 18.0.0-alpha.5 (2023-12-13)

### Feature

- Added `navRoot` and `contentType` to `restricted` key in blocks configuration. @sneridagh [#5517](https://github.com/plone/volto/issues/5517)

### Internal

- Add explicit dependency on the correct React (17.0.2) that Volto is using. Update dependency on `react-intersection-observer` @sneridagh [#5490](https://github.com/plone/volto/issues/5490)

### Documentation

- Improved grammar, style, and directly link to configuration in `volto-slate` readme. @stevepiercy [#5487](https://github.com/plone/volto/issues/5487)

## 18.0.0-alpha.4 (2023-12-02)

### Bugfix

- Fix the right order of parameters in normalizeExternalData.js @dobri1408 [#5347](https://github.com/plone/volto/issues/5347)

### Internal

- Prepare @plone/volto-slate for release, add a bit more of docs, and enable ESlint @sneridagh [#5486](https://github.com/plone/volto/issues/5486)
