// the settings of the page as plugin options, and as the code of a project,
// options that have their default value are left out

// the icons of version 3 of the plugin, from the readme
export const BOOTSTRAP_ALERTS = [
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
]

// a build of your own: different elements and class names, no icon
export const build = (alertOptions, originalChildren) => {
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

// the same build as text, for the code on the page (a test checks that both do the same)
const BUILD_CODE = `// your own HTML for the alerts
const build = (alertOptions, originalChildren) => {
    return {
        type: 'element',
        tagName: 'aside',
        properties: {
            className: ['callout', \`callout-\${alertOptions.keyword.toLowerCase()}\`],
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
}`

export const DEFAULTS = {
    breaks: false,
    html: false,
    supportLegacy: false,
    icons: 'octicons',
    build: 'github',
    stylesheet: true,
}

export function toOptions(settings) {

    const options = {}

    if (settings.supportLegacy) {
        options.supportLegacy = true
    }

    if (settings.icons === 'bootstrap') {
        options.alerts = BOOTSTRAP_ALERTS
    }

    if (settings.build === 'own') {
        options.build = build
    }

    return options

}

function alertsCode() {

    return [
        '// the icons of version 3 of the plugin, from the Bootstrap icons',
        'const alerts = [',
        ...BOOTSTRAP_ALERTS.map(({ keyword, icon, title }) => `    { keyword: '${keyword}', icon: '${icon}', title: '${title}' },`),
        ']',
    ].join('\n')

}

export function writeCode(settings) {

    const options = toOptions(settings)
    const optionLines = [
        ...(options.supportLegacy ? ['    supportLegacy: true,'] : []),
        ...(options.alerts ? ['    alerts,'] : []),
        ...(options.build ? ['    build,'] : []),
    ]
    const imports = [
        'import { unified } from \'unified\'',
        'import remarkParse from \'remark-parse\'',
        'import remarkGfm from \'remark-gfm\'',
        ...(settings.breaks ? ['import remarkBreaks from \'remark-breaks\''] : []),
        'import remarkRehype from \'remark-rehype\'',
        ...(settings.html ? ['import rehypeRaw from \'rehype-raw\'', 'import rehypeSanitize from \'rehype-sanitize\''] : []),
        'import rehypeStringify from \'rehype-stringify\'',
        'import { rehypeGithubAlerts } from \'rehype-github-alerts\'',
    ]
    const pipeline = [
        'const file = await unified()',
        '    .use(remarkParse)',
        '    .use(remarkGfm)',
        ...(settings.breaks ? ['    // line breaks like in the comments on GitHub', '    .use(remarkBreaks)'] : []),
        ...(settings.html ?
            [
                '    .use(remarkRehype, { allowDangerousHtml: true })',
                '    .use(rehypeRaw)',
                '    // removes dangerous HTML, before the alerts get created',
                '    .use(rehypeSanitize)',
            ] :
            ['    .use(remarkRehype)']),
        optionLines.length > 0 ? ['    .use(rehypeGithubAlerts, {', ...optionLines.map(line => `    ${line}`), '    })'].join('\n') : '    .use(rehypeGithubAlerts)',
        '    .use(rehypeStringify)',
        '    .process(markdown)',
        '',
        'const html = String(file)',
    ]

    return [
        imports.join('\n'),
        ...(settings.stylesheet ? ['// the stylesheet (with Next.js: in a layout)\nimport \'rehype-github-alerts/styling/css/index.css\''] : []),
        ...(options.alerts ? [alertsCode()] : []),
        ...(options.build ? [BUILD_CODE] : []),
        pipeline.join('\n'),
    ].join('\n\n')

}
