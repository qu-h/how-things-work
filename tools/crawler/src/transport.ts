import { agent } from './policy.js'

export interface Reply {
  status: number
  type: string
  text: string
  dom?: { title: string, links: string[] }
}
export type Transport = (url: string) => Promise<Reply>
export const refused = (status: number) => [401, 403, 429].includes(status)
const timeout = 15000
export const nodeFetch: Transport = async url => {
  const response = await fetch(url, {
    headers: { 'User-Agent': agent }, redirect: 'manual', signal: AbortSignal.timeout(timeout),
  })
  if (refused(response.status)) {
    void response.body?.cancel().catch(() => {})
    return { status: response.status, type: '', text: '' }
  }
  return { status: response.status, type: response.headers.get('content-type') ?? '', text: await response.text() }
}

export async function chrome() {
  const { chromium } = await import('playwright-core')
  const browser = await chromium.launch({ channel: 'chrome' })
  const get: Transport = async url => {
    const context = await browser.newContext({ userAgent: agent, javaScriptEnabled: false, serviceWorkers: 'block' })
    try {
      // A fresh cookie jar per URL. Parse HTML in Chrome without fetching subresources.
      const response = await context.request.get(url, { maxRedirects: 0, timeout })
      const reply: Reply = {
        status: response.status(), type: response.headers()['content-type'] ?? '',
        text: refused(response.status()) ? '' : await response.text(),
      }
      if (reply.status === 200 && reply.type.includes('text/html')) {
        await context.route('**/*', route => route.abort())
        const page = await context.newPage()
        await page.setContent(reply.text, { timeout, waitUntil: 'domcontentloaded' })
        reply.dom = { title: await page.title(), links: await page.locator('a[href]').evaluateAll(
          links => links.map(link => link.getAttribute('href') ?? '')) }
      }
      return reply
    } finally { await context.close() }
  }
  return { get, close: () => browser.close() }
}
