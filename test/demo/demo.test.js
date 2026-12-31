import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { createServer } from 'node:http'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { chromium } from 'playwright'
import sirv from 'sirv'
import { SAMPLES } from '../../examples/demo/samples.js'

// the demo page with a real server, like on GitHub Pages
const DEMO_DIRECTORY = fileURLToPath(new URL('../../.demo-build/', import.meta.url))

const files = sirv(DEMO_DIRECTORY)
const server = createServer((request, response) => {
    files(request, response, () => {
        response.writeHead(404).end()
    })
})

let origin = ''
let browser

before(async () => {
    await new Promise((resolve) => {
        server.listen(0, '127.0.0.1', resolve)
    })
    origin = `http://127.0.0.1:${String(server.address().port)}`
    browser = await chromium.launch()
})

after(async () => {
    await browser.close()
    server.closeAllConnections()
    await new Promise((resolve) => {
        server.close(resolve)
    })
})

// opens the page, errors: the errors of the page, requests: the ones to other servers
async function openDemo({ initScript, permissions = [] } = {}) {
    const context = await browser.newContext({ permissions })
    const page = await context.newPage()
    const errors = []
    const requests = []
    page.on('pageerror', (error) => {
        errors.push(error.message)
    })
    page.on('console', (message) => {
        if (message.type() === 'error') {
            errors.push(message.text())
        }
    })
    page.on('request', (request) => {
        if (!request.url().startsWith(origin) && !request.url().startsWith('data:')) {
            requests.push(request.url())
        }
    })
    if (initScript) {
        await page.addInitScript(initScript)
    }
    await page.goto(`${origin}/`)
    await page.locator('#preview .markdown-alert').first().waitFor()
    return { page, errors, requests, close: () => context.close() }
}

const count = (page, selector) => page.locator(`#preview ${selector}`).count()

async function setChecked(page, name, checked) {
    await page.locator(`#settings [name="${name}"]`).setChecked(checked)
}

async function selectOption(page, name, value) {
    await page.locator(`#settings [name="${name}"]`).selectOption(value)
}

test('shows the five alerts, without errors and without requests to other servers', async () => {
    const { page, errors, requests, close } = await openDemo()

    assert.deepEqual(await page.locator('#preview .markdown-alert').evaluateAll((alerts) => {
        return alerts.map(alert => alert.className)
    }), ['note', 'tip', 'important', 'warning', 'caution'].map(type => `markdown-alert markdown-alert-${type}`))
    assert.equal(await count(page, '.markdown-alert-title svg.octicon'), 5)
    // the stylesheet of the plugin got loaded
    assert.equal(await page.locator('#preview .markdown-alert').first().evaluate(alert => getComputedStyle(alert).borderLeftWidth), '4px')
    assert.equal(await page.locator('#without-gfm').isHidden(), true)
    assert.deepEqual(errors, [])
    assert.deepEqual(requests, [])

    await close()
})

test('updates the preview while typing', async () => {
    const { page, close } = await openDemo()

    await page.locator('#markdown').fill('> [!TIP]\n> typed on the page')

    assert.equal(await count(page, '.markdown-alert'), 1)
    assert.equal(await count(page, '.markdown-alert-tip'), 1)
    assert.match(await page.locator('#html').textContent(), /<p>typed on the page<\/p>/)

    await close()
})

test('shows every example', async () => {
    const { page, errors, close } = await openDemo()
    const expected = { alerts: 5, content: 2, blockquotes: 0, legacy: 0, html: 2 }

    for (const [name, alerts] of Object.entries(expected)) {
        await page.locator('#sample').selectOption(name)
        assert.equal(await page.locator('#markdown').inputValue(), SAMPLES[name], name)
        assert.equal(await count(page, '.markdown-alert'), alerts, name)
    }

    // like on github: an alert in a details element stays a blockquote, in a section it is an alert
    await setChecked(page, 'html', true)
    assert.equal(await count(page, 'details blockquote'), 1)
    assert.equal(await count(page, 'section .markdown-alert-tip'), 1)

    // the nested one is two blockquotes
    await page.locator('#sample').selectOption('blockquotes')
    assert.equal(await count(page, 'blockquote'), 6)

    await page.locator('#sample').selectOption('legacy')
    await setChecked(page, 'supportLegacy', true)
    assert.equal(await count(page, '.markdown-alert'), 2)

    assert.deepEqual(errors, [])
    await close()
})

test('changes the result with the settings', async () => {
    const { page, close } = await openDemo()

    await setChecked(page, 'breaks', true)
    await page.locator('#markdown').fill('> [!NOTE]\n> one\n> two')
    assert.equal(await count(page, '.markdown-alert br'), 1)
    await setChecked(page, 'breaks', false)
    assert.equal(await count(page, '.markdown-alert br'), 0)

    await page.locator('#sample').selectOption('alerts')
    await selectOption(page, 'icons', 'bootstrap')
    assert.equal(await count(page, '.markdown-alert-title svg[fill="currentColor"]'), 5)

    await selectOption(page, 'build', 'own')
    assert.equal(await count(page, 'aside.callout'), 5)
    assert.equal(await count(page, '.markdown-alert'), 0)

    await setChecked(page, 'stylesheet', false)
    assert.equal(await page.locator('#stylesheet').evaluate(link => link.disabled), true)

    await selectOption(page, 'theme', 'dark')
    assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'dark')
    await selectOption(page, 'theme', 'light')
    assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'light')

    await close()
})

// the code on the page is what a project has to write, run it with the real packages
test('shows code that creates the same HTML as the preview', async () => {
    const { page, close } = await openDemo()
    const combinations = [
        {},
        { breaks: true },
        { supportLegacy: true, icons: 'bootstrap' },
        { build: 'own', stylesheet: false },
        { html: true, breaks: true, icons: 'bootstrap', build: 'own' },
    ]

    for (const [index, combination] of combinations.entries()) {
        for (const name of ['alerts', 'content', 'legacy']) {
            await page.locator('#sample').selectOption(name)
            await setChecked(page, 'breaks', combination.breaks ?? false)
            await setChecked(page, 'html', combination.html ?? false)
            await setChecked(page, 'supportLegacy', combination.supportLegacy ?? false)
            await setChecked(page, 'stylesheet', combination.stylesheet ?? true)
            await selectOption(page, 'icons', combination.icons ?? 'octicons')
            await selectOption(page, 'build', combination.build ?? 'github')

            const code = await page.locator('#code').textContent()
            const file = new URL(`code-${String(index)}-${name}.js`, pathToFileURL(DEMO_DIRECTORY))
            await fs.writeFile(file, [
                `const markdown = ${JSON.stringify(SAMPLES[name])}`,
                // node can not import a stylesheet
                code.replace(/^import '.*\.css'$/m, ''),
                'export { html }',
            ].join('\n'))
            const { html } = await import(file.href)

            assert.equal(html, await page.locator('#html').textContent(), `${JSON.stringify(combination)} ${name}`)
            assert.equal(code.includes('styling/css/index.css'), combination.stylesheet ?? true)
        }
    }

    await close()
})

test('copies the code', async () => {
    const { page, close } = await openDemo({ permissions: ['clipboard-read', 'clipboard-write'] })

    await page.locator('#copy').click()

    // windows adds carriage returns to the text in the clipboard
    const copied = await page.evaluate(() => navigator.clipboard.readText())
    assert.equal(copied.replaceAll('\r\n', '\n'), await page.locator('#code').textContent())
    assert.equal(await page.locator('#copy').textContent(), 'Copied')

    await close()
})

// like safari before 16.4, which has no lookbehind in regular expressions
test('shows the alerts in a browser that can not run remark-gfm', async () => {
    const { page, errors, close } = await openDemo({
        initScript: () => {
            const NativeRegExp = window.RegExp
            window.RegExp = new Proxy(NativeRegExp, {
                construct(target, [pattern, flags]) {
                    if (String(pattern).includes('(?<')) {
                        throw new SyntaxError('Invalid regular expression: invalid group specifier name')
                    }
                    return new target(pattern, flags)
                },
            })
        },
    })

    assert.equal(await count(page, '.markdown-alert'), 5)
    assert.equal(await page.locator('#without-gfm').isVisible(), true)
    assert.deepEqual(errors, [])

    await close()
})
