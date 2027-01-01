# Contributing to rehype-github-alerts

## contributing (help / PRs appreciated 😊)

please first open a ticket on the [github issues page](https://github.com/chrisweb/rehype-github-alerts/issues) of this project and explain what fix or improvement you want to provide (remember the github ticket number, you will need it for the commit message later on). For a bug, add the markdown (or MDX) and the code you used, and if possible what GitHub renders for that markdown

go to the [github page of this project](https://github.com/chrisweb/rehype-github-alerts) and hit the fork button, then clone your fork:

```shell
git clone https://github.com/YOUR_GITHUB_USER/rehype-github-alerts.git
```

the work on the next version happens in the `beta` branch (right now version 5), start your changes from there:

```shell
git checkout beta
```

when you are done coding, build, run the tests and the linting (see below), then commit your changes (if your commit is related to a ticket, start your commit message with "#TICKET_NUMBER", this will "link" the commit to the ticket)

```shell
git commit -m "#TICKET_NUMBER commit message"
```

now open the github page of your fork and hit the pull request button, the pull request goes into the `beta` branch (`main` only gets the stable releases). The CI runs the lint and all the tests of your pull request

## the goal of this project

this plugin does the same as GitHub: if you are not sure how something should behave, then check what GitHub renders for the same markdown. The tests compare the output of the plugin with HTML that got rendered by GitHub (see [test fixtures](#test-fixtures))

## development: setup

install a current version of [Node.js](https://nodejs.org), the CI tests Node.js 22, 24 and 26

install the dependencies:

```shell
npm ci
```

## development: build

```shell
npm run build
```

the build (the `dist` folder) is part of the repository: when you change the source code (`src/`), rebuild it and commit it together with your changes, the CI checks that `dist` matches the source

## development: linting

```shell
npm run lint
```

it checks the source, the tests, the demo page and the configuration, warnings fail it too (`npm run lint-fix` fixes what it can). Run it after a build: the type tests (`test/types.ts`) use the types in `dist`

## development: tests

```shell
npm test
```

it builds the plugin, checks the types, and runs the tests with the coverage, which has to be 100%

* a bug fix comes with a test that fails without the fix
* the examples of the README that have a `<!-- readme test: ... -->` comment get run by the tests, if you change one of them, then update the result that the README shows

### test fixtures

most tests are fixtures: a markdown file (`test/fixtures/*.md`, or `test/html_fixtures/*.md` if it contains HTML) and the HTML that GitHub renders for it. Each fixture gets tested with and without rehype-raw. To add one, create the markdown file and run the tests, the HTML file gets created for you, for this you need a GitHub token, the [README explains how to get one](README.md#test-fixtures)

### the demo page

the demo page (`examples/demo`, published on [GitHub Pages](https://chrisweb.github.io/rehype-github-alerts/)) has its own tests, they run in Chromium (install it once with `npx playwright install chromium`):

```shell
npm run test-demo
```

the page has to work on iOS 16: no CSS nesting, no `color-mix()` and no `light-dark()`, and no request to another server

### the example

```shell
cd examples/simple-rehype-example
npm ci
npm start
```
