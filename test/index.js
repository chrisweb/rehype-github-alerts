import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import test from 'node:test'
import { createGfmFixtures } from 'create-gfm-fixtures'
import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkBreaks from 'remark-breaks'
import remarkGfm from 'remark-gfm'
import remarkRehype from 'remark-rehype'
import rehypeRaw from 'rehype-raw'
import rehypeStringify from 'rehype-stringify'
import octicons from '@primer/octicons'
import { compile } from '@mdx-js/mdx'
import { defaultBuild, rehypeGithubAlerts } from 'rehype-github-alerts'
import dotenv from 'dotenv'

// Note: original code in here is inspired by:
// https://github.com/rehypejs/rehype-github/blob/main/packages/emoji/test/index.js

dotenv.config()

// automatically create new fixtures
await createGfmFixtures(new URL('fixtures/', import.meta.url))
await createGfmFixtures(new URL('html_fixtures/', import.meta.url))
// fixtures for legacy alerts must get created manually
// as GitHub removed support for legacy alerts
// the twbs-icons fixtures are not created automatically
// as they are custom icons

// test the module
await test('should expose the public api', async function () {
    const api = await import('rehype-github-alerts')

    assert.deepEqual(Object.keys(api).sort(), [
        'default',
        'defaultBuild',
        'rehypeGithubAlerts',
    ])
    // @next/mdx uses the default export when the plugin is given by its name
    assert.equal(api.default, api.rehypeGithubAlerts)
})

// the fixtures run with and without rehype-raw, because rehype-raw merges
// and splits text nodes, which means the plugin gets a different tree
await runTests('fixtures')
await runTests('fixtures', { raw: true })
// markdown that contains html needs rehype-raw
await runTests('html_fixtures', { raw: true })
await runTests('legacy_fixtures', { supportLegacy: true })
await runTests('legacy_fixtures', { supportLegacy: true, raw: true })
await runTests('twbs-icons_fixtures', { twbsIcons: true })

// test with Element icon instead of string
await test('should handle Element icon object', async function () {
    const iconElement = {
        type: 'element',
        tagName: 'svg',
        properties: { className: ['custom-icon'] },
        children: [{
            type: 'element',
            tagName: 'path',
            properties: { d: 'M0 0' },
            children: []
        }]
    }

    const processor = unified()
        .use(remarkParse)
        .use(remarkGfm)
        .use(remarkRehype)
        .use(rehypeGithubAlerts, {
            alerts: [{
                keyword: 'NOTE',
                icon: iconElement,
                title: 'Note'
            }]
        })
        .use(rehypeStringify)

    const input = '> [!NOTE]\n> Test content'
    const actual = String(await processor.process(input))

    assert.ok(actual.includes('custom-icon'), 'should use Element icon')
    assert.ok(actual.includes('markdown-alert'), 'should create alert')
})

// test with invalid icon HTML
await test('should handle invalid icon HTML gracefully', async function () {
    const processor = unified()
        .use(remarkParse)
        .use(remarkGfm)
        .use(remarkRehype)
        .use(rehypeGithubAlerts, {
            alerts: [{
                keyword: 'NOTE',
                icon: '', // Empty string - will result in undefined alertIconElement
                title: 'Note'
            }]
        })
        .use(rehypeStringify)

    const input = '> [!NOTE]\n> Test content'
    const actual = String(await processor.process(input))

    // Should keep original blockquote when icon parsing fails
    assert.ok(actual.includes('<blockquote>'), 'should keep blockquote when icon fails')
})

// test with custom build function returning null
await test('should handle custom build returning null', async function () {
    const processor = unified()
        .use(remarkParse)
        .use(remarkGfm)
        .use(remarkRehype)
        .use(rehypeGithubAlerts, {
            build: () => null // Custom build that returns null
        })
        .use(rehypeStringify)

    const input = '> [!NOTE]\n> Test content'
    const actual = String(await processor.process(input))

    // Original blockquote should be preserved when build returns null
    assert.ok(actual.includes('<blockquote>'), 'should keep blockquote when build returns null')
})

// test legacy format with non-text child in strong tag
await test('should handle legacy format edge cases', async function () {
    const processor = unified()
        .use(remarkParse)
        .use(remarkGfm)
        .use(remarkRehype)
        .use(rehypeGithubAlerts, {
            supportLegacy: true,
            alerts: [{
                keyword: 'NOTE',
                icon: '<svg class="icon"></svg>',
                title: 'Note'
            }]
        })
        .use(rehypeStringify)

    // This creates a strong tag without text child (edge case for extractHeaderData)
    const input = '> **\n> Content'
    const actual = String(await processor.process(input))

    // Should keep blockquote when extractHeaderData returns null
    assert.ok(actual.includes('<blockquote>'), 'should keep blockquote for invalid legacy format')
})

// test with manually created tree to trigger edge cases
await test('should handle edge case with empty blockquote children', async function () {
    const { rehypeGithubAlerts } = await import('rehype-github-alerts')
    const plugin = rehypeGithubAlerts()

    // Create a tree with an empty blockquote
    const tree = {
        type: 'root',
        children: [
            {
                type: 'element',
                tagName: 'blockquote',
                properties: {},
                children: [] // Empty children array
            }
        ]
    }

    // This should not throw and should skip the empty blockquote
    plugin(tree)

    assert.equal(tree.children[0].tagName, 'blockquote', 'empty blockquote should remain unchanged')
})

// test with manually created tree for paragraph with strong but no text in legacy mode
await test('should handle legacy strong tag without text child', async function () {
    const { rehypeGithubAlerts } = await import('rehype-github-alerts')
    const plugin = rehypeGithubAlerts({ supportLegacy: true })

    // Create a tree with a blockquote containing a paragraph with strong tag but no text
    const tree = {
        type: 'root',
        children: [
            {
                type: 'element',
                tagName: 'blockquote',
                properties: {},
                children: [
                    {
                        type: 'text',
                        value: '\n'
                    },
                    {
                        type: 'element',
                        tagName: 'p',
                        properties: {},
                        children: [
                            {
                                type: 'element',
                                tagName: 'strong',
                                properties: {},
                                children: [
                                    {
                                        type: 'element', // Not a text node
                                        tagName: 'em',
                                        properties: {},
                                        children: []
                                    }
                                ]
                            }
                        ]
                    }
                ]
            }
        ]
    }

    // This should trigger the alertType === undefined check
    plugin(tree)

    assert.equal(tree.children[0].tagName, 'blockquote', 'blockquote should remain when strong has no text child')
})

// the options of one processor must not change the result of another one
await test('should not share options between processors', async function () {
    const first = createProcessor({ alerts: [{ keyword: 'NOTE', icon: '<svg></svg>', title: 'First' }] }).freeze()
    const second = createProcessor({ alerts: [{ keyword: 'NOTE', icon: '<svg></svg>', title: 'Second' }] }).freeze()

    assert.match(String(await first.process('> [!NOTE]\n> content')), /First/)
    assert.match(String(await second.process('> [!NOTE]\n> content')), /Second/)
})

await test('should use the default alerts when the alerts option is undefined', async function () {
    const actual = String(await createProcessor({ alerts: undefined }).process('> [!NOTE]\n> content'))

    assert.match(actual, /markdown-alert-note/)
})

await test('should accept null as options', function () {
    const tree = root([h('blockquote', [h('p', [text('[!NOTE]\ncontent')])])])

    rehypeGithubAlerts(null)(tree)

    assert.equal(tree.children[0].tagName, 'div')
})

await test('should ignore changes of the options object after the plugin got created', function () {
    const options = { supportLegacy: true }
    const plugin = rehypeGithubAlerts(options)
    const tree = root([h('blockquote', [h('p', [h('strong', [text('Note')]), text('\ncontent')])])])

    options.supportLegacy = false
    plugin(tree)

    assert.equal(tree.children[0].tagName, 'div')
})

// a custom build may for example translate the title
await test('should not share default alerts that got modified by a custom build', function () {
    const build = (alert, children) => {
        alert.title = 'Hinweis'
        return defaultBuild(alert, children)
    }
    const createTree = () => root([h('blockquote', [h('p', [text('[!NOTE]\ncontent')])])])
    const [first, second] = [createTree(), createTree()]

    rehypeGithubAlerts({ build })(first)
    rehypeGithubAlerts()(second)

    assert.equal(first.children[0].children[0].children[1].value, 'Hinweis')
    assert.equal(second.children[0].children[0].children[1].value, 'Note')
})

// plugins that run later may modify the icon of a single alert
await test('should not share an Element icon between alerts', function () {
    const icon = h('svg', [h('path')])
    const tree = root([
        h('blockquote', [h('p', [text('[!NOTE]\nfirst')])]),
        h('blockquote', [h('p', [text('[!NOTE]\nsecond')])]),
    ])

    rehypeGithubAlerts({ alerts: [{ keyword: 'NOTE', icon, title: 'Note' }] })(tree)

    const [firstIcon, secondIcon] = tree.children.map(alert => alert.children[0].children[0])
    assert.deepEqual(firstIcon, icon)
    assert.notEqual(firstIcon, secondIcon)
    assert.notEqual(firstIcon.children[0], secondIcon.children[0])
})

await test('should not throw on an empty paragraph', function () {
    assertUnchanged(root([h('blockquote', [h('p')])]))
})

await test('should not throw on an empty strong element in legacy mode', function () {
    assertUnchanged(root([h('blockquote', [h('p', [h('strong')])])]), { supportLegacy: true })
})

// github removed the legacy syntax before this could get verified
await test('should support content on the same line in legacy mode', function () {
    const tree = root([h('blockquote', [h('p', [h('strong', [text('Note')]), text(' content')])])])

    rehypeGithubAlerts({ supportLegacy: true })(tree)

    assert.deepEqual(tree.children[0].children.slice(1), [h('p', [text(' content')])])
})

await test('should keep the content when there is no whitespace between elements', function () {
    const tree = root([h('blockquote', [h('p', [text('[!NOTE]\nfirst')]), h('p', [text('second')])])])

    rehypeGithubAlerts()(tree)

    assert.deepEqual(tree.children[0].children.slice(1), [h('p', [text('first')]), h('p', [text('second')])])
})

await test('should support windows and old mac line endings after the marker', function () {
    for (const lineEnding of ['\r\n', '\r']) {
        const tree = root([h('blockquote', [h('p', [text(`[!NOTE]${lineEnding}content`)])])])

        rehypeGithubAlerts()(tree)

        assert.deepEqual(tree.children[0].children.slice(1), [h('p', [text('content')])])
    }
})

// github loses the text in this case, we prefer to not lose content
await test('should keep the blockquote when there is loose text before the paragraph', function () {
    assertUnchanged(root([h('blockquote', [text('loose text'), h('p', [text('[!NOTE]\ncontent')])])]))
})

// github removes html comments, the fixtures can not contain any
await test('should ignore html comments before the marker', function () {
    const tree = root([h('blockquote', [text('\n'), comment(), text('\n'), h('p', [text('[!NOTE]\ncontent')])])])

    rehypeGithubAlerts()(tree)

    assert.deepEqual(tree.children[0].children.slice(1), [h('p', [text('content')])])
})

await test('should keep the blockquote when a html comment follows the marker', function () {
    assertUnchanged(root([h('blockquote', [h('p', [text('[!NOTE] '), comment(), text('\ncontent')])])]))
})

// this is different from a comment that is followed by text (in the same paragraph)
await test('should ignore a html comment at the end of the first paragraph', function () {
    const tree = root([h('blockquote', [h('p', [text('[!NOTE] '), comment()]), text('\n'), h('ul')])])

    rehypeGithubAlerts()(tree)

    assert.equal(tree.children[0].tagName, 'div')
    assert.deepEqual(tree.children[0].children.slice(1), [text('\n'), h('ul')])
})

await test('should keep the blockquote when the only content is a html comment', function () {
    assertUnchanged(root([h('blockquote', [h('p', [text('[!NOTE]\n'), comment()])])]))
    assertUnchanged(root([h('blockquote', [h('p', [text('[!NOTE]')]), text('\n'), comment(), text('\n')])]))
})

// react-markdown does not parse html (by default), it keeps it in raw nodes
await test('should support html that has not been parsed', async function () {
    const processor = unified()
        .use(remarkParse)
        .use(remarkRehype, { allowDangerousHtml: true })
        .use(rehypeGithubAlerts)
        .use(rehypeStringify, { allowDangerousHtml: true })
    const expected = /^<div class="markdown-alert markdown-alert-note">.*<p>content<\/p>\n<\/div>$/

    assert.match(String(await processor.process('> [!NOTE]<br>content')), expected)
    assert.match(String(await processor.process('> [!NOTE]<br />\n> content')), expected)
    assert.match(String(await processor.process('> <!-- comment -->\n>\n> [!NOTE]\n> content')), expected)
    assert.match(String(await processor.process('> [!NOTE] <b>bold</b>\n> content')), /^<blockquote>/)
    assert.match(String(await processor.process('> [!NOTE]\n>\n> <!-- comment -->')), /^<blockquote>/)
})

await test('should create alerts inside of a complete html document', function () {
    const body = h('body', [h('main', [h('blockquote', [h('p', [text('[!NOTE]\ncontent')])])])])

    rehypeGithubAlerts()(root([h('html', [h('head'), body])]))

    assert.deepEqual(body.children[0].children[0].properties.className, ['markdown-alert', 'markdown-alert-note'])
})

// github removes unknown elements like components, but keeps the alerts inside of them
await test('should create alerts inside of mdx components', async function () {
    const mdx = '<Tabs>\n\n> [!NOTE]\n> in a component\n\n- > [!NOTE]\n  > in a list item\n\n</Tabs>'
    let component
    const getComponent = () => (tree) => {
        component = tree.children.find(child => child.name === 'Tabs')
    }

    await compile(mdx, { rehypePlugins: [rehypeGithubAlerts, getComponent] })

    const elements = component.children.filter(child => child.type === 'element')
    assert.deepEqual(elements.map(element => element.tagName), ['div', 'ul'])
    assert.doesNotMatch(JSON.stringify(elements[1]), /markdown-alert/)
})

await test('should pass the alert and its content to a custom build', function () {
    const calls = []
    const tree = root([h('blockquote', [text('\n'), h('p', [text('[!NOTE]\ncontent')]), text('\n')])])

    rehypeGithubAlerts({
        build: (alert, children) => {
            calls.push({ alert, children })
            return defaultBuild(alert, children)
        }
    })(tree)

    assert.equal(calls.length, 1)
    assert.equal(calls[0].alert.keyword, 'NOTE')
    assert.deepEqual(calls[0].children, [h('p', [text('content')]), text('\n')])
})

// the icons are copied into the source to avoid shipping all the octicons,
// when this test fails after an update of @primer/octicons, update the icons
await test('should use the latest octicons as default icons', async function () {
    const names = { NOTE: 'info', IMPORTANT: 'report', WARNING: 'alert', TIP: 'light-bulb', CAUTION: 'stop' }
    const source = await fs.readFile(new URL('../dist/index.js', import.meta.url), 'utf8')

    for (const [keyword, name] of Object.entries(names)) {
        const actual = String(await createProcessor().process(`> [!${keyword}]\n> content`))
        const [, path] = /d="([^"]+)"/.exec(octicons[name].heights[16].path)

        assert.ok(actual.includes(`class="octicon octicon-${name} mr-2"`), name)
        assert.ok(actual.includes(`<path d="${path}"></path>`), name)
    }

    assert.ok(!source.includes('@primer/octicons'), 'should not import all the octicons')
})

await test('should only style elements inside of alerts', async function () {
    const css = await fs.readFile(new URL('../dist/styling/css/index.css', import.meta.url), 'utf8')
    const selectors = [...css.replaceAll(/\/\*.*?\*\//gs, '').matchAll(/^\s*([^\s@{}][^{}]*)\{/gm)].map(match => match[1].trim())

    assert.ok(selectors.length > 10)
    for (const selector of selectors) {
        assert.match(selector, /^(:root$|\.markdown-alert|:where\(\[class\*="?markdown-alert"?\]\) )/)
    }
    // the selector must have the same specificity as .octicon, so that the styles
    // of users still win, and also match if a custom build has no .markdown-alert class
    assert.ok(selectors.some(selector => /^:where\(\[class\*="?markdown-alert"?\]\) \.octicon$/.test(selector)))
})

// the examples of the readme get run, so that the documented output stays true,
// a comment before a code block marks it: <!-- readme test: usage code -->
const readmeBlocks = async () => {
    const readme = (await fs.readFile(new URL('../README.md', import.meta.url), 'utf8')).replaceAll('\r\n', '\n')
    return Object.fromEntries([...readme.matchAll(/<!-- readme test: ([\w ]+) -->\n```\w+\n([\s\S]*?)\n```/g)].map(match => [match[1], match[2]]))
}

// the code runs in a file inside of the repository, where the packages can be found
const runReadmeCode = async (name, code) => {
    const file = new URL(`../.readme-test/${name}.js`, import.meta.url)
    await fs.mkdir(new URL('./', file), { recursive: true })
    await fs.writeFile(file, code)
    return import(`${file.href}?${String(Date.now())}`)
}

await test('should create the HTML that the usage example of the readme shows', async function () {
    const blocks = await readmeBlocks()
    const { html } = await runReadmeCode('usage', `${blocks['usage code']}\nexport { html }\n`)

    assert.equal(html, blocks['usage html'])
})

await test('should create the HTML that the build example of the readme shows', async function () {
    const blocks = await readmeBlocks()
    const { build } = await runReadmeCode('build', `${blocks['build code']}\nexport { build }\n`)
    const actual = String(await createProcessor({ build }).process(blocks['build markdown']))

    assert.equal(actual, blocks['build html'])
})

function h(tagName, children = []) {
    return { type: 'element', tagName, properties: {}, children }
}

function text(value) {
    return { type: 'text', value }
}

function comment() {
    return { type: 'comment', value: ' comment ' }
}

function root(children) {
    return { type: 'root', children }
}

function assertUnchanged(tree, options) {
    const before = structuredClone(tree)
    rehypeGithubAlerts(options)(tree)
    assert.deepEqual(tree, before)
}

function createProcessor(options, { breaks = false, raw = false } = {}) {
    const processor = unified().use(remarkParse).use(remarkGfm)
    if (breaks) {
        processor.use(remarkBreaks)
    }
    processor.use(remarkRehype, { allowDangerousHtml: raw })
    if (raw) {
        processor.use(rehypeRaw)
    }
    return processor.use(rehypeGithubAlerts, options).use(rehypeStringify)
}

async function runTests(fixture, { supportLegacy = false, twbsIcons = false, raw = false } = {}) {

    const path = new URL(fixture + '/', import.meta.url)
    const files = await fs.readdir(path)
    const extension = '.md'
    let index = -1

    while (++index < files.length) {

        const d = files[index]

        if (!d.endsWith(extension)) {
            continue
        }

        const name = d.slice(0, -extension.length)

        test(fixture + ' ' + name + (raw ? ' (rehype-raw)' : ''), async () => {

            const input = await fs.readFile(new URL(name + '.md', path))
            let expected = String(await fs.readFile(new URL(name + '.html', path)))

            /** @type { IOptions } */
            const rehypeGithubAlertsOptions = {
                supportLegacy: supportLegacy,
            }

            if (twbsIcons) {
                rehypeGithubAlertsOptions.alerts = [
                    {
                        keyword: 'NOTE',
                        icon: '<svg class="octicon octicon-info" viewBox="0 0 16 16" version="1.1" width="16" height="16" aria-hidden="true"><path d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8Zm8-6.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM6.5 7.75A.75.75 0 0 1 7.25 7h1a.75.75 0 0 1 .75.75v2.75h.25a.75.75 0 0 1 0 1.5h-2a.75.75 0 0 1 0-1.5h.25v-2h-.25a.75.75 0 0 1-.75-.75ZM8 6a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z"></path></svg>',
                        title: 'Note',
                    },
                    {
                        keyword: 'IMPORTANT',
                        icon: '<svg class="octicon octicon-report" viewBox="0 0 16 16" version="1.1" width="16" height="16" aria-hidden="true"><path d="M0 1.75C0 .784.784 0 1.75 0h12.5C15.216 0 16 .784 16 1.75v9.5A1.75 1.75 0 0 1 14.25 13H8.06l-2.573 2.573A1.458 1.458 0 0 1 3 14.543V13H1.75A1.75 1.75 0 0 1 0 11.25Zm1.75-.25a.25.25 0 0 0-.25.25v9.5c0 .138.112.25.25.25h2a.75.75 0 0 1 .75.75v2.19l2.72-2.72a.749.749 0 0 1 .53-.22h6.5a.25.25 0 0 0 .25-.25v-9.5a.25.25 0 0 0-.25-.25Zm7 2.25v2.5a.75.75 0 0 1-1.5 0v-2.5a.75.75 0 0 1 1.5 0ZM9 9a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z"></path></svg>',
                        title: 'Important',
                    },
                    {
                        keyword: 'WARNING',
                        icon: '<svg class="octicon octicon-alert" viewBox="0 0 16 16" version="1.1" width="16" height="16" aria-hidden="true"><path d="M6.457 1.047c.659-1.234 2.427-1.234 3.086 0l6.082 11.378A1.75 1.75 0 0 1 14.082 15H1.918a1.75 1.75 0 0 1-1.543-2.575Zm1.763.707a.25.25 0 0 0-.44 0L1.698 13.132a.25.25 0 0 0 .22.368h12.164a.25.25 0 0 0 .22-.368Zm.53 3.996v2.5a.75.75 0 0 1-1.5 0v-2.5a.75.75 0 0 1 1.5 0ZM9 11a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z"></path></svg>',
                        title: 'Warning',
                    },
                    {
                        keyword: 'TIP',
                        icon: '<svg class="octicon octicon-light-bulb" viewBox="0 0 16 16" version="1.1" width="16" height="16" aria-hidden="true"><path d="M8 1.5c-2.363 0-4 1.69-4 3.75 0 .984.424 1.625.984 2.304l.214.253c.223.264.47.556.673.848.284.411.537.896.621 1.49a.75.75 0 0 1-1.484.211c-.04-.282-.163-.547-.37-.847a8.456 8.456 0 0 0-.542-.68c-.084-.1-.173-.205-.268-.32C3.201 7.75 2.5 6.766 2.5 5.25 2.5 2.31 4.863 0 8 0s5.5 2.31 5.5 5.25c0 1.516-.701 2.5-1.328 3.259-.095.115-.184.22-.268.319-.207.245-.383.453-.541.681-.208.3-.33.565-.37.847a.751.751 0 0 1-1.485-.212c.084-.593.337-1.078.621-1.489.203-.292.45-.584.673-.848.075-.088.147-.173.213-.253.561-.679.985-1.32.985-2.304 0-2.06-1.637-3.75-4-3.75ZM5.75 12h4.5a.75.75 0 0 1 0 1.5h-4.5a.75.75 0 0 1 0-1.5ZM6 15.25a.75.75 0 0 1 .75-.75h2.5a.75.75 0 0 1 0 1.5h-2.5a.75.75 0 0 1-.75-.75Z"></path></svg>',
                        title: 'Tip',
                    },
                    {
                        keyword: 'CAUTION',
                        icon: '<svg class="octicon octicon-stop" viewBox="0 0 16 16" version="1.1" width="16" height="16" aria-hidden="true"><path d="M4.47.22A.749.749 0 0 1 5 0h6c.199 0 .389.079.53.22l4.25 4.25c.141.14.22.331.22.53v6a.749.749 0 0 1-.22.53l-4.25 4.25A.749.749 0 0 1 11 16H5a.749.749 0 0 1-.53-.22L.22 11.53A.749.749 0 0 1 0 11V5c0-.199.079-.389.22-.53Zm.84 1.28L1.5 5.31v5.38l3.81 3.81h5.38l3.81-3.81V5.31L10.69 1.5ZM8 4a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A.75.75 0 0 1 8 4Zm0 8a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z"></path></svg>',
                        title: 'Caution',
                    },
                ]
            }

            // create-gfm-fixtures renders files named *.comment.md like a github comment,
            // in comments github turns soft line breaks into hard line breaks
            const breaks = name.endsWith('.comment')
            const processor = createProcessor(rehypeGithubAlertsOptions, { breaks, raw })

            let actual = String(await processor.process(input))

            if (actual && !/\n$/.test(actual)) {
                actual += '\n'
            }

            actual = actual.replaceAll('\r\n', '\n')
            // github marks its icons with an attribute that has no effect on the result
            expected = expected.replaceAll('\r\n', '\n').replaceAll(' data-component="Octicon"', '')

            assert.equal(actual, expected, name)

        })

    }

}
