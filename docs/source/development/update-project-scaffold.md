---
myst:
  html_meta:
    "description": "Update the scaffold of a Volto project or add-on generated with Cookieplone to the latest templates."
    "property=og:description": "Update the scaffold of a Volto project or add-on generated with Cookieplone to the latest templates."
    "property=og:title": "Update your project or add-on scaffold"
    "keywords": "Volto, Plone, frontend, Cookieplone, project, add-on, scaffold, update, upgrade"
---

(update-project-scaffold-label)=

# Update your project or add-on scaffold

{term}`Cookieplone` generates the scaffold of your project or add-on: the {file}`Makefile`, {file}`package.json`, {file}`pnpm-workspace.yaml`, {file}`Dockerfile`, CI workflows, and other files around your code.
The Cookieplone templates follow the current Volto release.
When they change, for example when Volto moves to a new version of `pnpm`, you can update your scaffold in one of the following ways.

-   {ref}`Generate the scaffold again <update-project-scaffold-regenerate-label>` with the latest templates and the answers that Cookieplone saved for your project.
    This is the quickest way if you keep your code in your project's add-ons.
-   {ref}`Ask your coding agent <update-project-scaffold-agent-label>` to do it for you.
-   {ref}`Follow the steps in the upgrade guide <update-project-scaffold-by-hand-label>` by hand.

```{tip}
Keep all your code inside your project's add-ons, and keep your changes to the generated files small.
Then updating the scaffold is mostly a matter of generating it again.
```


(update-project-scaffold-regenerate-label)=

## Generate the scaffold again

Cookieplone saves the answers you gave when it generated your project or add-on in a {file}`.cookieplone.json` file at its root.
It records the template that you used in the `__template__` key, and each of your answers, such as the title, the Python package name, or the GitHub organization.

```json
{
    "title": "My Site",
    "author": "Jane Doe",
    "email": "jane@example.com",
    "python_package_name": "my.site",
    "github_organization": "example",
    "__template__": "project"
}
```

Cookieplone can read this file back to generate the same project with the latest templates, without asking the questions again.
From an empty folder outside your project, run the following command.

```shell
uvx cookieplone --answers-file /path/to/your-project/.cookieplone.json --no-input
```

Cookieplone takes the template and all your answers from the file.
Leave out `--no-input` to go through the questions again, with your answers as the defaults, for example to change one of them.

Then bring your own work into the new scaffold.

1.  Copy your add-ons from {file}`frontend/packages` and {file}`backend/src`, and any other code you added.
2.  Compare the rest of the files with your project, and copy over your own changes, such as extra dependencies, CI steps, or deployment settings.
    Some generated values are new on each run, such as the database password in {file}`docker-compose.yml` and {file}`devops/.env_gha`.
    Keep your project's values for those.
3.  Install, run the tests, and commit.

If your project has no {file}`.cookieplone.json`, because an older version of Cookieplone generated it, run `uvx cookieplone`, choose the same template, and give the same answers as the first time.


(update-project-scaffold-agent-label)=

## Ask your coding agent

If you use an AI coding agent, it can do either of the other ways for you.
For example:

```text
Regenerate the project scaffold with Cookieplone and the answers saved in .cookieplone.json, keeping the customizations and the current code in it.
```

Or point it to the section of the {doc}`../upgrade-guide/index` that you need to follow, and ask it to apply it to your project.

Review its changes, and run the install and the tests yourself before you commit.


(update-project-scaffold-by-hand-label)=

## Update the scaffold by hand

The {doc}`../upgrade-guide/index` lists each change that needs action in your project, with the steps to make it.
For example, {ref}`pnpm-plugin-volto-label` describes the move to `pnpm` 12 and `@plone/pnpm-plugin-volto` in Volto 19.9.0.


## See also

-   {doc}`upgrade-volto`
-   {doc}`../conceptual-guides/pnpm`
