// the markdown pipeline of the demo page, demo-build bundles it with its
// dependencies into .demo-build/render.js
import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkGfm from 'remark-gfm'
import remarkBreaks from 'remark-breaks'
import remarkRehype from 'remark-rehype'
import rehypeRaw from 'rehype-raw'
import rehypeSanitize from 'rehype-sanitize'
import rehypeStringify from 'rehype-stringify'
import { rehypeGithubAlerts } from '../dist/index.js'

// the page always removes dangerous HTML, also without rehype-raw: markdown
// links can have dangerous urls too
function run(markdown, { breaks, html }, options, gfm) {

    const processor = unified().use(remarkParse)

    if (gfm) {
        processor.use(remarkGfm)
    }

    if (breaks) {
        processor.use(remarkBreaks)
    }

    processor.use(remarkRehype, { allowDangerousHtml: html })

    if (html) {
        processor.use(rehypeRaw)
    }

    return String(processor.use(rehypeSanitize).use(rehypeGithubAlerts, options).use(rehypeStringify).processSync(markdown))

}

// remark-gfm finds links with a regular expression that safari only supports
// since 16.4, older versions throw a SyntaxError, then the page renders without it
export function render(markdown, settings, options) {

    try {
        return { html: run(markdown, settings, options, true), gfm: true }
    } catch (error) {
        if (!(error instanceof SyntaxError)) {
            throw error
        }
        return { html: run(markdown, settings, options, false), gfm: false }
    }

}
