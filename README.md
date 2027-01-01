[![npm version](https://img.shields.io/npm/v/rehype-github-alerts.svg?style=flat)](https://www.npmjs.com/package/rehype-github-alerts)
[![GitHub license](https://img.shields.io/github/license/chrisweb/rehype-github-alerts?style=flat)](https://github.com/chrisweb/rehype-github-alerts/blob/main/LICENSE)

# rehype-github-alerts

> [!IMPORTANT]  
> Are you upgrading from v4? Then have a look at the [migrating from v4 to v5](#migrating-from-v4-to-v5) chapter

A [rehype](https://github.com/rehypejs/rehype) plugin that turns [GitHub alerts](https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax#alerts) (also called admonitions or callouts) in your markdown into the same alerts on your website. The goal is to render them exactly like GitHub does: the tests compare the output of this plugin with HTML that got rendered by GitHub.

Try it on the **[demo page](https://chrisweb.github.io/rehype-github-alerts/)**: write markdown and see the alerts, change the options and get the code for your project

There are 5 types of alerts:

> [!NOTE]  
> Highlights information that users should take into account, even when skimming.

> [!TIP]  
> Optional information to help a user be more successful.

> [!IMPORTANT]  
> Crucial information necessary for users to succeed.

> [!WARNING]  
> Critical content demanding immediate user attention due to potential risks.

> [!CAUTION]  
> Negative potential consequences of an action.

The markdown for the 5 alerts above:

```md
> [!NOTE]
> Highlights information that users should take into account, even when skimming.

> [!TIP]
> Optional information to help a user be more successful.

> [!IMPORTANT]
> Crucial information necessary for users to succeed.

> [!WARNING]
> Critical content demanding immediate user attention due to potential risks.

> [!CAUTION]
> Negative potential consequences of an action.
```

There is nothing to configure, all [options](#options) have defaults: the 5 alerts with their icons, and HTML that is the same as the one of GitHub. You can change the alerts, the icons and the HTML, and the package has a [stylesheet](#styling) if you want the alerts to look like on GitHub.

## installation

```shell
npm i rehype-github-alerts --save-exact
```

Version 5 is a beta for now, install it with `npm i rehype-github-alerts@beta --save-exact`

The package is [ESM only](https://gist.github.com/sindresorhus/a39789f98801d908bbc7ff3ecc99d99c), like the other unified plugins. In CommonJS files you can use `require('rehype-github-alerts')` since Node.js 20.19 and 22.12 (see [loading ECMAScript modules using require()](https://nodejs.org/api/modules.html#loading-ecmascript-modules-using-require))

## usage

### with unified

Add the plugin after [remark-rehype](https://github.com/remarkjs/remark-rehype), which turns the markdown into HTML (the plugin is also the default export, `import rehypeGithubAlerts from 'rehype-github-alerts'` works too):

<!-- readme test: usage code -->
```js
import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkGfm from 'remark-gfm'
import remarkRehype from 'remark-rehype'
import rehypeStringify from 'rehype-stringify'
import { rehypeGithubAlerts } from 'rehype-github-alerts'

const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype)
    .use(rehypeGithubAlerts)
    .use(rehypeStringify)
    .process('> [!TIP]\n> Alerts are blockquotes that start with an alert type.')

const html = String(file)
```

The result (the `<svg>` is the icon):

<!-- readme test: usage html -->
```html
<div class="markdown-alert markdown-alert-tip"><p class="markdown-alert-title"><svg class="octicon octicon-light-bulb mr-2" viewBox="0 0 16 16" version="1.1" width="16" height="16" aria-hidden="true"><path d="M8 1.5c-2.363 0-4 1.69-4 3.75 0 .984.424 1.625.984 2.304l.214.253c.223.264.47.556.673.848.284.411.537.896.621 1.49a.75.75 0 0 1-1.484.211c-.04-.282-.163-.547-.37-.847a8.456 8.456 0 0 0-.542-.68c-.084-.1-.173-.205-.268-.32C3.201 7.75 2.5 6.766 2.5 5.25 2.5 2.31 4.863 0 8 0s5.5 2.31 5.5 5.25c0 1.516-.701 2.5-1.328 3.259-.095.115-.184.22-.268.319-.207.245-.383.453-.541.681-.208.3-.33.565-.37.847a.751.751 0 0 1-1.485-.212c.084-.593.337-1.078.621-1.489.203-.292.45-.584.673-.848.075-.088.147-.173.213-.253.561-.679.985-1.32.985-2.304 0-2.06-1.637-3.75-4-3.75ZM5.75 12h4.5a.75.75 0 0 1 0 1.5h-4.5a.75.75 0 0 1 0-1.5ZM6 15.25a.75.75 0 0 1 .75-.75h2.5a.75.75 0 0 1 0 1.5h-2.5a.75.75 0 0 1-.75-.75Z"></path></svg>Tip</p><p>Alerts are blockquotes that start with an alert type.</p>
</div>
```

If the markdown can contain HTML and you use [rehype-raw](https://github.com/rehypejs/rehype-raw), then add rehype-github-alerts after it. If the markdown comes from your users, remove dangerous HTML with [rehype-sanitize](https://github.com/rehypejs/rehype-sanitize) before this plugin, else the sanitizer removes the classes and icons of the alerts.

### with MDX

Add it to the `rehypePlugins` of [MDX](https://mdxjs.com/):

```js
import { compile } from '@mdx-js/mdx'
import { rehypeGithubAlerts } from 'rehype-github-alerts'

const code = await compile(markdown, { rehypePlugins: [rehypeGithubAlerts] })
```

### with Next.js

With [@next/mdx](https://nextjs.org/docs/app/guides/mdx) and Turbopack (the default since Next.js 16), the options of the MDX loader have to be serializable, use the name of the plugin (since version 5.0.0-beta.1):

```js
// next.config.mjs
import createMDX from '@next/mdx'

const withMDX = createMDX({
    options: {
        rehypePlugins: [['rehype-github-alerts', { supportLegacy: false }]],
    },
})

export default withMDX({
    pageExtensions: ['js', 'jsx', 'ts', 'tsx', 'md', 'mdx'],
})
```

Options that contain a function, like a [build](#build), are not serializable. Put the plugin and its options in a module of their own:

```js
// lib/mdx/rehype-github-alerts.mjs
import { rehypeGithubAlerts } from 'rehype-github-alerts'

export default [rehypeGithubAlerts, { build: myBuild }]
```

and use the path of that module instead of the name of the plugin:

```js
import path from 'node:path'

// in the options of createMDX
rehypePlugins: [path.join(process.cwd(), 'lib', 'mdx', 'rehype-github-alerts.mjs')],
```

With webpack (`next build --webpack`) you can also import the plugin in `next.config` and pass it to `rehypePlugins`. I published a [Next.js MDX tutorial](https://chris.lu/web_development/tutorials/next-js-static-first-mdx-starterkit) on my blog, it has a page about [using rehype-github-alerts with Next.js](https://chris.lu/web_development/tutorials/next-js-static-first-mdx-starterkit/github-like-alerts-plugin)

### with react-markdown

```jsx
import Markdown from 'react-markdown'
import { rehypeGithubAlerts } from 'rehype-github-alerts'

<Markdown rehypePlugins={[rehypeGithubAlerts]}>{markdown}</Markdown>
```

### with Astro

Astro has an example in its documentation: [markdown plugins](https://docs.astro.build/en/guides/markdown-content/#markdown-processor-plugins)

## migrating from v4 to v5

For most projects there is nothing to do, the options and the HTML of the alerts did not change

### blockquotes that are not alerts anymore

The following blockquotes are now regular blockquotes, same as on GitHub (see ["when does a blockquote become an alert"](#when-does-a-blockquote-become-an-alert)):

* blockquotes inside of lists and other blockquotes ([#26](https://github.com/chrisweb/rehype-github-alerts/issues/26))
* blockquotes inside of `<div>` and `<details>` elements, if you use rehype-raw or if another rehype plugin (that runs before this one) adds the `<div>`, this does not affect JSX elements in MDX files ([#27](https://github.com/chrisweb/rehype-github-alerts/issues/27))
* blockquotes with formatted text on the same line as the alert type, for example `> [!NOTE] **title**`, put the text on the next line instead ([#28](https://github.com/chrisweb/rehype-github-alerts/issues/28))
* blockquotes with something before the alert type, for example a heading ([#29](https://github.com/chrisweb/rehype-github-alerts/issues/29))
* blockquotes with an HTML comment after the alert type and text on the next line, for example `> [!NOTE] <!-- comment -->`, and alerts that only contain a comment ([#38](https://github.com/chrisweb/rehype-github-alerts/issues/38))

### octicons and stylesheet

* `@primer/octicons` does not get installed by this package anymore, if you import it in your own code, then add it to the dependencies of your project ([#24](https://github.com/chrisweb/rehype-github-alerts/issues/24))
* if you use the stylesheet of this package, then it only applies to icons inside of elements with a class name that contains `markdown-alert`, before it changed every `.octicon` on the page ([#32](https://github.com/chrisweb/rehype-github-alerts/issues/32))

## when does a blockquote become an alert

A blockquote becomes an alert, like on GitHub, when:

* the alert type (for example `[!NOTE]`) is the first thing in the blockquote and nothing else is on the same line (no text, no title)
* there is some content after the alert type
* the blockquote is NOT inside of a list, another blockquote, a `<div>` or a `<details>` element

The alert type is not case sensitive, `[!note]` works too. You can see all the cases on the [demo page](https://chrisweb.github.io/rehype-github-alerts/), choose the example "What stays a blockquote".

> [!TIP]  
> Alerts inside of MDX components, like `<MyComponent>`, will work. If another rehype plugin wraps your content in `<div>` elements, then add that plugin after rehype-github-alerts.

### line breaks

GitHub renders markdown files (like this README) and comments differently: in comments (issues, pull requests, discussions and releases) it turns every line break into a `<br>`, in files it does not. This plugin does what markdown does in files, if you want line breaks like in comments, then add the [remark-breaks](https://github.com/remarkjs/remark-breaks) plugin.

Without remark-breaks, end a line with two spaces (a [hard line break](https://spec.commonmark.org/0.31.2/#hard-line-breaks)) to continue on the next line:

```md
> [!TIP]
> first line  
> second line
```

```html
<div class="markdown-alert markdown-alert-tip">
    <p class="markdown-alert-title">(...)</p>
    <p>first line<br>
    second line</p>
</div>
```

To create two paragraphs (with or without remark-breaks), add an empty line:

```md
> [!TIP]
> first paragraph
>
> second paragraph
```

```html
<div class="markdown-alert markdown-alert-tip">
    <p class="markdown-alert-title">(...)</p>
    <p>first paragraph</p>
    <p>second paragraph</p>
</div>
```

## options

All options are optional:

| option | type | default | |
| --- | --- | --- | --- |
| `alerts` | `IAlert[]` | the 5 alerts of GitHub | the alert types and their title and icon |
| `build` | `DefaultBuildType` | `defaultBuild` | creates the HTML of an alert |
| `supportLegacy` | `boolean` | `false` | also supports the [legacy syntax](#legacy-syntax) |

### alerts

Each alert has 3 properties:

* `keyword`: the alert type in the markdown, `NOTE` for `[!NOTE]` (not case sensitive)
* `title`: the text in the title of the alert
* `icon`: the icon in the title, an SVG as a string or as a [hast](https://github.com/syntax-tree/hast) element

The alerts of the options replace the 5 default alerts: to add a type of your own, add the 5 types of GitHub too. You can also change the titles, for example to translate them:

```js
const options = {
    alerts: [
        { keyword: 'NOTE', icon: '<svg ...>', title: 'Hinweis' },
        // ...
        { keyword: 'QUESTION', icon: '<svg ...>', title: 'Question' },
    ],
}
```

The default icons are the [GitHub Primer Octicons](https://primer.style/foundations/icons/), since v5 the 5 icons that are needed are part of this package.

#### other icons

You are not limited to the octicons, you could use the [lucide icons](https://lucide.dev/packages), the [Material Symbols icons](https://fonts.google.com/icons) or the [Font Awesome Free icons](https://github.com/FortAwesome/Font-Awesome). These are the icons of version 3, from the [Bootstrap icons](https://icons.getbootstrap.com/), if you want to keep them:

<details>
<summary>alerts option with the Bootstrap icons</summary>

```js
alerts: [
    {
        keyword: 'NOTE',
        // bootstrap icon: info-circle
        icon: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16"/><path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0"/></svg>',
        title: 'Note',
    },
    {
        keyword: 'IMPORTANT',
        // bootstrap icon: exclamation-square
        icon: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M14 1a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1zM2 0a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2z"/><path d="M7.002 11a1 1 0 1 1 2 0 1 1 0 0 1-2 0zM7.1 4.995a.905.905 0 1 1 1.8 0l-.35 3.507a.552.552 0 0 1-1.1 0z"/></svg>',
        title: 'Important',
    },
    {
        keyword: 'WARNING',
        // bootstrap icon: exclamation-triangle
        icon: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M7.938 2.016A.13.13 0 0 1 8.002 2a.13.13 0 0 1 .063.016.146.146 0 0 1 .054.057l6.857 11.667c.036.06.035.124.002.183a.163.163 0 0 1-.054.06.116.116 0 0 1-.066.017H1.146a.115.115 0 0 1-.066-.017.163.163 0 0 1-.054-.06.176.176 0 0 1 .002-.183L7.884 2.073a.147.147 0 0 1 .054-.057zm1.044-.45a1.13 1.13 0 0 0-1.96 0L.165 13.233c-.457.778.091 1.767.98 1.767h13.713c.889 0 1.438-.99.98-1.767L8.982 1.566z"/><path d="M7.002 12a1 1 0 1 1 2 0 1 1 0 0 1-2 0zM7.1 5.995a.905.905 0 1 1 1.8 0l-.35 3.507a.552.552 0 0 1-1.1 0z"/></svg>',
        title: 'Warning',
    },
    {
        keyword: 'TIP',
        // bootstrap icon: lightbulb
        icon: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M2 6a6 6 0 1 1 10.174 4.31c-.203.196-.359.4-.453.619l-.762 1.769A.5.5 0 0 1 10.5 13a.5.5 0 0 1 0 1 .5.5 0 0 1 0 1l-.224.447a1 1 0 0 1-.894.553H6.618a1 1 0 0 1-.894-.553L5.5 15a.5.5 0 0 1 0-1 .5.5 0 0 1 0-1 .5.5 0 0 1-.46-.302l-.761-1.77a1.964 1.964 0 0 0-.453-.618A5.984 5.984 0 0 1 2 6m6-5a5 5 0 0 0-3.479 8.592c.263.254.514.564.676.941L5.83 12h4.342l.632-1.467c.162-.377.413-.687.676-.941A5 5 0 0 0 8 1"/></svg>',
        title: 'Tip',
    },
    {
        keyword: 'CAUTION',
        // bootstrap icon: exclamation-octagon
        icon: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M4.54.146A.5.5 0 0 1 4.893 0h6.214a.5.5 0 0 1 .353.146l4.394 4.394a.5.5 0 0 1 .146.353v6.214a.5.5 0 0 1-.146.353l-4.394 4.394a.5.5 0 0 1-.353.146H4.893a.5.5 0 0 1-.353-.146L.146 11.46A.5.5 0 0 1 0 11.107V4.893a.5.5 0 0 1 .146-.353L4.54.146zM5.1 1 1 5.1v5.8L5.1 15h5.8l4.1-4.1V5.1L10.9 1z"/><path d="M7.002 11a1 1 0 1 1 2 0 1 1 0 0 1-2 0zM7.1 4.995a.905.905 0 1 1 1.8 0l-.35 3.507a.552.552 0 0 1-1.1 0z"/></svg>',
        title: 'Caution',
    },
],
```

</details>

### build

The build is a function that creates the HTML of an alert, as a [hast](https://github.com/syntax-tree/hast) element. It gets two arguments:

* `alertOptions`: the alert (`IAlert`) that matched, with its keyword, title and icon
* `originalChildren`: the content of the alert (`ElementContent[]`), without the alert type

For example, to use other elements and class names:

<!-- readme test: build code -->
```js
const build = (alertOptions, originalChildren) => {
    return {
        type: 'element',
        tagName: 'aside',
        properties: {
            className: ['callout', `callout-${alertOptions.keyword.toLowerCase()}`],
        },
        children: [
            {
                type: 'element',
                tagName: 'p',
                properties: { className: ['callout-title'] },
                children: [{ type: 'text', value: alertOptions.title }],
            },
            ...originalChildren,
        ],
    }
}
```

With `.use(rehypeGithubAlerts, { build })`, this markdown:

<!-- readme test: build markdown -->
```md
> [!NOTE]
> A note with a custom build.
```

becomes:

<!-- readme test: build html -->
```html
<aside class="callout callout-note"><p class="callout-title">Note</p><p>A note with a custom build.</p>
</aside>
```

The package also exports the `defaultBuild`, which creates the HTML of GitHub. A build that returns `null` keeps the blockquote.

### legacy syntax

Before the alert types, GitHub had a syntax with a bold keyword. GitHub removed it on 14 November 2023, this plugin still supports it if you set `supportLegacy` to `true`:

```md
> **Note**
> I'm a note :wave:

> **Warning**
> I'm a warning
```

## styling

The package has a stylesheet, to make the alerts look like on GitHub. Import it where your project imports CSS, for example in a layout of Next.js:

```js
import 'rehype-github-alerts/styling/css/index.css'
```

Or copy what you need from [dist/styling/css/index.css](./dist/styling/css/index.css) into your own CSS. The colors have a light and a dark version (with `prefers-color-scheme`), and you can change them with CSS variables:

| variable | used for |
| --- | --- |
| `--rehype-github-alerts-note-color`, `-tip-color`, `-important-color`, `-warning-color`, `-caution-color` | the border and the title of each type |
| `--rehype-github-alerts-default-color` | the border of alerts of your own types |
| `--rehype-github-alerts-default-space` | the spacing (`1rem`) |
| `--rehype-github-alerts-default-fontFamily`, `-default-fontWeight` | the font, and the weight of the title |

For example, for a page that has its own dark theme:

```css
:root[data-theme="dark"] {
    --rehype-github-alerts-note-color: rgb(68, 147, 248);
}
```

## types

The package has TypeScript types, for the options:

```ts
import { rehypeGithubAlerts, type IOptions } from 'rehype-github-alerts'

const options: IOptions = {
    alerts: [
        {
            keyword: 'MY_ALERT',
            icon: '<svg width="16" height="16" viewBox="0 0 16 16"></svg>',
            title: 'My Alert',
        },
    ],
}
```

In a JavaScript file, use JSDoc:

```js
/** @type {import('rehype-github-alerts').IOptions} */
const options = {
    supportLegacy: false,
}
```

The other types are `IAlert` (an alert) and `DefaultBuildType` (the build).

## examples

* the [demo page](https://chrisweb.github.io/rehype-github-alerts/), its source is in [examples/demo](./examples/demo)
* a [rehype example](./examples/simple-rehype-example/README.md), in `examples/simple-rehype-example`
* my blog [chris.lu](https://chris.lu/web_development) uses the plugin with a custom build, the configuration is in [lib/mdx/rehype-github-alerts.mjs](https://github.com/chrisweb/chris.lu/blob/main/lib/mdx/rehype-github-alerts.mjs) and the styling in [app/global.css](https://github.com/chrisweb/chris.lu/blob/main/app/global.css)

## development

The tests use the [test runner of Node.js](https://nodejs.org/api/test.html), they are in the `/test` directory:

* `npm test`: builds the plugin, checks the types and runs the tests with the coverage (which has to be 100%)
* `npm run test-demo`: builds the demo page and tests it in Chromium (the first time, install it with `npx playwright install chromium`)
* `npm run lint`: ESLint, warnings fail it too

### test fixtures

Most tests are fixtures: a markdown file and the HTML that GitHub renders for it. To add one, create a markdown file in `test/fixtures` (or `test/html_fixtures` if it contains HTML) and run the tests, [create-gfm-fixtures](https://github.com/wooorm/create-gfm-fixtures) creates the HTML file. If the name ends with `.comment.md`, then GitHub renders it like a comment (every line break becomes a `<br>`).

For this you need a **personal GitHub access token**, because the tool creates a gist with your markdown, reads the HTML of it and then deletes it:

1. create a token on the ["New fine-grained personal access token"](https://github.com/settings/personal-access-tokens/new) page, with the **Gists** permission set to read/write (see [creating a fine-grained personal access token](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens#creating-a-fine-grained-personal-access-token))
2. copy `.env.example` to `.env` and put your token in it

## bug reports, ideas and contributing

If you find a bug, please open an issue on the [issues page](https://github.com/chrisweb/rehype-github-alerts/issues), with the markdown (or MDX) and the code you used, if possible. I or a contributor will have a look at it.

If you have an idea, use the ["Feature Request"](https://github.com/chrisweb/rehype-github-alerts/issues/new/choose) template, and for feedback there is the [rehype discussion about this plugin](https://github.com/orgs/rehypejs/discussions/157).

Pull requests are welcome 😉, to get started check out the [CONTRIBUTING.md](CONTRIBUTING.md) guide.

## related packages

* [remark-gfm](https://github.com/remarkjs/remark-gfm) adds the rest of [GitHub Flavored Markdown](https://github.github.com/gfm/): autolinks, footnotes, strikethrough, tables and task lists
* [remark-breaks](https://github.com/remarkjs/remark-breaks) turns every line break into a `<br>`, like GitHub does in comments

### alternatives

* [remark-github-beta-blockquote-admonitions](https://www.npmjs.com/package/remark-github-beta-blockquote-admonitions) does the same with a **remark** plugin (instead of a rehype plugin)
* [rehype-github-alert](https://www.npmjs.com/package/rehype-github-alert) (without the "s") is the official package of the [rehype-github](https://github.com/rehypejs/rehype-github) repository
* [rehype-callouts](https://github.com/lin-stephanie/rehype-callouts) is NOT about doing the same as GitHub (even though it uses blockquotes too), it has nice features like nested callouts and custom titles
