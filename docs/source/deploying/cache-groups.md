---
myst:
  html_meta:
    "description": "How a caching proxy can expire the pages that Volto renders when the content on them changes."
    "property=og:description": "How a caching proxy can expire the pages that Volto renders when the content on them changes."
    "property=og:title": "Cache groups"
    "keywords": "Volto, Plone, frontend, React, deploying, caching, proxy, Varnish, Cache-Groups, purge"
---

# Cache groups

A caching proxy, such as Varnish, can store the pages that Volto renders on the server.
The proxy then has to know which pages to expire when content changes.
For example, a new title for a news item also changes the home page that lists it.

The backend can send a `Cache-Groups` header ({rfc}`9875`) with its API responses, which contains at most five labels for what the response shows.
Volto collects the labels of all API responses that a page is made from, and sends them with the page.
When content changes, the backend sends the labels of that content to the proxy, which expires the API responses and the pages that have one of them.

Volto only does this for anonymous visitors.
It sends no extra headers when the backend sends no `Cache-Groups`.

## Requirements

-   A version of `plone.app.caching` that sends `Cache-Groups`, with that feature enabled.
-   A caching proxy that stores the labels, and expires pages by label.
-   Volto requests the API from the backend directly, not through the proxy, because the proxy may remove the labels.
    Set {doc}`RAZZLE_INTERNAL_API_PATH <../configuration/environmentvariables>` to the address of the backend.
-   Set {ref}`querystringSearchGet <settings-reference-querystringsearchget-label>` to `true` when you use listing blocks.
    The backend sends no labels with the response to a `POST` request.

## Response headers

`Cache-Groups`
:   The labels of all API responses together.
    When these are more than five, Volto replaces them with the label `any`, which the backend expires after every change.
    The proxy removes the labels before it sends the page to the visitor.

`Cache-Control`
:   `public, max-age=0, s-maxage=<seconds>, must-revalidate`, with the shortest `s-maxage` of all API responses.
    Volto only sends this when every API response has both labels and an `s-maxage`.
    Otherwise there is something on the page whose changes the proxy would not hear about, and the configuration of the proxy determines how long it stores the page.
    Volto does not replace a `Cache-Control` header that is already set.
