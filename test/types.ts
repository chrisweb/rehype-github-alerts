// this file does not get executed, "npm run typecheck" verifies
// that the published types support all the ways to use the plugin
import { unified } from 'unified'
import { defaultBuild, rehypeGithubAlerts, type DefaultBuildType, type IOptions } from 'rehype-github-alerts'
import rehypeGithubAlertsDefault from 'rehype-github-alerts'

const build: DefaultBuildType = (alertOptions, originalChildren) => {
    return originalChildren.length > 0 ? defaultBuild(alertOptions, originalChildren) : null
}

const options: IOptions = {
    alerts: [{ keyword: 'MY_ALERT', icon: '<svg></svg>', title: 'My Alert' }],
    supportLegacy: true,
    build,
}

rehypeGithubAlerts()
unified().use(rehypeGithubAlerts)
unified().use(rehypeGithubAlerts, options)
unified().use([rehypeGithubAlerts])
unified().use([[rehypeGithubAlerts, { supportLegacy: true }]])
unified().use(rehypeGithubAlertsDefault, { supportLegacy: true })
