// copies the demo page into .demo-build, together with the bundled markdown
// pipeline (it uses the build of the plugin in dist) and the stylesheet
import { build } from 'esbuild'
import fs from 'node:fs'

const out = '.demo-build'

fs.rmSync(out, { recursive: true, force: true })
fs.cpSync('examples/demo', out, { recursive: true })
fs.copyFileSync('dist/styling/css/index.css', `${out}/rehype-github-alerts.css`)

await build({
    entryPoints: ['scripts/demo-render.js'],
    outfile: `${out}/render.js`,
    bundle: true,
    minify: true,
    format: 'esm',
    // the maintainer's iPhone runs iOS 16
    target: 'safari16',
    legalComments: 'linked',
    logLevel: 'warning',
})
