export const sites = ['https://well-kept-secrets.vercel.app/', 'https://electronics-101-six.vercel.app/']
export const agent = 'HTWInventory'
export const backoff = (attempt: number) => 1000 * 2 ** attempt

// Only public slug paths. Never preserve queries, credentials or fragments.
export function normalize(raw: string, base: string) {
  try {
    const url = new URL(raw, base)
    if (!sites.includes(url.origin + '/') || url.origin !== new URL(base).origin ||
        url.username || url.password || url.search || !/^\/[a-z0-9/_-]*(?:\.xml)?$/i.test(url.pathname) ||
        /(?:^|\/)(?:api|login|logout|admin|users?|auth|profile|account|private|token)(?:\/|$)|[a-z0-9]{24}|\d{7}/i.test(url.pathname)) return
    return url.origin + url.pathname
  } catch { return }
}

type Group = { agents: string[], rules: { allow: boolean, path: string }[], delay: number }
export function robots(input: string) {
  const groups: Group[] = []
  const maps: string[] = []
  let group: Group | undefined
  let directives = false
  for (const line of input.split(/[\r\n]+/)) {
    const match = /^\s*([\w-]+)\s*:\s*([^#]*)/.exec(line)
    if (!match) continue
    const key = match[1]!.toLowerCase()
    const value = match[2]!.trim()
    if (key === 'sitemap') maps.push(value)
    if (key === 'user-agent') {
      if (!group || directives) {
        group = { agents: [], rules: [], delay: 0 }
        groups.push(group)
        directives = false
      }
      group.agents.push(value.toLowerCase())
    } else if (group && ['allow','disallow','crawl-delay'].includes(key)) {
      directives = true
      if (key === 'crawl-delay') {
        if (Number(value) > 0) group.delay = Math.max(group.delay, Number(value)*1000)
      } else if (value) group.rules.push({ allow: key === 'allow', path: value })
    }
  }
  const specific = groups.filter(g => g.agents.includes(agent.toLowerCase()))
  const selected = specific.length ? specific : groups.filter(g => g.agents.includes('*'))
  const rules = selected.flatMap(g => g.rules).sort((a,b) =>
    b.path.length - a.path.length || Number(b.allow) - Number(a.allow))
  return {
    maps, delay: Math.max(1000, ...selected.map(g => g.delay)),
    allows(url: string) {
      const path = new URL(url).pathname
      return rules.find(rule => {
        const pattern = rule.path.replace(/%([\da-f]{2})/gi, (s, hex) => {
          const c = String.fromCharCode(parseInt(hex,16))
          return /[\w.~-]/.test(c) ? c : s
        })
        const escaped = pattern.replace(/\$$/, '').replace(/[.+?^$(){}|[\]\\]/g, '\\$&').replaceAll('*','.*')
        return new RegExp('^' + escaped + (pattern.endsWith('$') ? '$' : '')).test(path)
      })?.allow ?? true
    },
  }
}
