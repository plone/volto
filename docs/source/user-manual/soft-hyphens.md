---
myst:
  html_meta:
    "description": "Control where long words break with soft hyphens in Volto, the Plone 6 frontend."
    "property=og:description": "Control where long words break with soft hyphens in Volto, the Plone 6 frontend."
    "property=og:title": "How to use soft hyphens in Volto"
    "keywords": "Volto, Plone, frontend, React, User manual, soft hyphen, shy, hyphenation, line break"
---

(soft-hyphens-label)=

# Control word breaks with soft hyphens

A soft hyphen is an invisible character that marks where a long word may break.
The browser breaks the word there only when it does not fit on the line, and then shows a hyphen at the end of the line.
Soft hyphens are most useful in titles and headings with long words, especially on small screens.

A soft hyphen is the Unicode character `U+00AD`.
In HTML, it can also be written as `&shy;`.


(insert-a-soft-hyphen-label)=

## Insert a soft hyphen

Volto has no button or keyboard shortcut to insert a soft hyphen.
Instead, copy one from another application, such as a word processor or a character map, and paste it into the word.
Pasting formatted text from a web page that uses `&shy;` also works, because the browser has already converted it to the character.
You can use soft hyphens in the title, the description, and the text of blocks.

```{note}
Typing the text `&shy;` does not insert a soft hyphen in any field, including the title and the description.
It is saved as typed, and appears as the literal text `&shy;` on the page, in the browser tab, and in the page's metadata.
```

Soft hyphens are invisible while you edit, unless the line breaks at one.


(soft-hyphens-in-metadata-label)=

## Soft hyphens in page metadata

Volto removes soft hyphens from the `title` tag and from the `description`, `og:title`, and `og:description` meta tags.
Browser tabs, search engines, and link previews on other sites therefore receive the words without them.


(soft-hyphens-and-search-label)=

## Soft hyphens and search

Plone's search treats a soft hyphen as a boundary between words.
A search for a whole word does not find content where that word appears only with soft hyphens.


(automatic-hyphenation-label)=

## Automatic hyphenation

Browsers can also hyphenate words on their own, where the theme sets the CSS property `hyphens: auto`.
The browser then uses the rules for the language of the page.
Volto sets the page language from the language of the content item, so make sure that it matches the language of your text.

Depending on the browser, a word with soft hyphens may still break at other positions where automatic hyphenation is active.
