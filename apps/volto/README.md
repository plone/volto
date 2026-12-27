# `@plone/volto-dev`

The app that develops Volto core. It is never published.

It has the files that a project's app has, and uses `@plone/volto` through the
workspace, so Volto core runs the same way as a project does.
`make start` and the acceptance tests run it.

Add-ons of core, such as `@plone/volto-coresandbox`, are loaded with `ADDONS`.
