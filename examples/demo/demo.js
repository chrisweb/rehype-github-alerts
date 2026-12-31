import { render } from './render.js'
import { SAMPLES } from './samples.js'
import { DEFAULTS, toOptions, writeCode } from './options.js'

const find = id => document.getElementById(id)

const settings = find('settings')
const markdown = find('markdown')
const sample = find('sample')

function readSettings() {

    const { elements } = settings

    return Object.fromEntries(Object.entries(DEFAULTS).map(([name, value]) => {
        return [name, typeof value === 'boolean' ? elements[name].checked : elements[name].value]
    }))

}

function update() {

    const current = readSettings()
    const { html, gfm } = render(markdown.value, current, toOptions(current))

    find('preview').innerHTML = html
    find('without-gfm').hidden = gfm
    find('html').textContent = html
    find('stylesheet').disabled = !current.stylesheet
    find('code').textContent = writeCode(current)

}

const systemTheme = matchMedia('(prefers-color-scheme: dark)')

function applyTheme() {

    document.documentElement.dataset.theme = settings.elements.theme.value || (systemTheme.matches ? 'dark' : 'light')

}

sample.addEventListener('change', () => {
    markdown.value = SAMPLES[sample.value]
    update()
})

markdown.addEventListener('input', update)
settings.addEventListener('input', () => {
    applyTheme()
    update()
})
settings.addEventListener('submit', (event) => {
    event.preventDefault()
})
systemTheme.addEventListener('change', applyTheme)

find('copy').addEventListener('click', async () => {

    const button = find('copy')

    try {
        await navigator.clipboard.writeText(find('code').textContent)
        button.textContent = 'Copied'
    } catch {
        // the browser does not allow it: select the code instead
        getSelection().selectAllChildren(find('code'))
        button.textContent = 'Selected, copy it now'
    }

    setTimeout(() => {
        button.textContent = 'Copy code'
    }, 2000)

})

markdown.value = SAMPLES[sample.value]
applyTheme()
update()
